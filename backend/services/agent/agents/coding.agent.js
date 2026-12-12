import { checkAgentLimit } from "../config/agentLimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"
import { parseJsonResponse } from "../utils/parseJsonResponse.js"

const contentToText = (content) => typeof content === "string"
  ? content
  : Array.isArray(content)
    ? content.map((part) => part?.text || "").join("\n")
    : ""

const getCodeFiles = (content, userPrompt) => {
  try {
    const parsed = parseJsonResponse(content)
    if (Array.isArray(parsed?.files) && parsed.files.length) return normalizeFiles(parsed.files, userPrompt)
  } catch {
    // Some model responses contain code without following the requested JSON format.
  }

  const text = contentToText(content).trim()
  const delimitedFiles = [...text.matchAll(/(?:^|\n)\s*---\s*FILE:\s*([^\n]+?)\s*---\s*\n([\s\S]*?)(?=\n\s*---\s*FILE:|\s*$)/gi)]
  if (delimitedFiles.length) {
    return normalizeFiles(delimitedFiles.map(([, name, source]) => ({ name, content: source.trim() })), userPrompt)
  }
  const fencedBlocks = [...text.matchAll(/```([\w.+-]*)\s*([\s\S]*?)```/g)]
  if (fencedBlocks.length > 1) {
    const used = new Set()
    const files = fencedBlocks.map(([, language, source], index) => {
      const lang = language.toLowerCase()
      const extension = lang === "html" ? "html" : lang === "css" ? "css" : ["js", "javascript"].includes(lang) ? "js" : "txt"
      const defaults = extension === "html" ? "index.html" : extension === "css" ? "style.css" : extension === "js" ? "script.js" : `file-${index + 1}.txt`
      let name = defaults
      let suffix = 2
      while (used.has(name)) name = `${defaults.replace(/\.[^.]+$/, "")}-${suffix++}.${extension}`
      used.add(name)
      return { name, content: source.trim() }
    })
    return normalizeFiles(files, userPrompt)
  }
  const fencedCode = fencedBlocks[0]?.[2]
  const code = fencedCode?.trim() || text
  const asksForPython = /\bpython\b|\.py\b/i.test(userPrompt)
  const looksLikePython = /^(?:#!.*python|\s*(?:import\s+|from\s+\S+\s+import\s+|def\s+\w+|class\s+\w+|print\s*\(|if\s+__name__\s*==))/m.test(code)

  if (asksForPython && looksLikePython) {
    return [{ name: "main.py", content: code }]
  }

  const asksForWeb = /\b(html|css|javascript|website|web app|landing page|frontend)\b/i.test(userPrompt)
  if (asksForWeb && /<(!doctype|html|body|main|div)\b/i.test(code)) {
    return [{ name: "index.html", content: code }]
  }

  throw new Error("The coding model did not return a code file. Try a more specific request, such as ‘Write a Python program that adds two numbers.’")
}

const normalizeFiles = (files, userPrompt) => {
  const seen = new Set()
  const normalized = files
    .filter((file) => file && typeof file.name === "string" && typeof file.content === "string")
    .map((file) => ({ name: file.name.trim().replace(/\\/g, "/").replace(/^\/+/, ""), content: file.content.trim() }))
    .filter((file) => {
      if (!file.name || !file.content || file.name.includes("..") || seen.has(file.name)) return false
      seen.add(file.name)
      return true
    })
  if (!normalized.length) throw new Error("The coding model returned empty files.")
  const asksForWeb = /\b(html|css|javascript|website|web app|landing page|frontend)\b/i.test(userPrompt)
  if (asksForWeb && !normalized.some((file) => file.name.toLowerCase() === "index.html")) {
    throw new Error("The coding model did not return an index.html file for the requested web project.")
  }
  return normalized
}

export const codingAgent=async (state) => {
try {
   await checkAgentLimit(state.userId,"coding")
   const llm=await getModel("coding")
   const requestText=String(state.prompt || "").toLowerCase()
   let intent = /\b(build|create|make|write|generate|implement|develop|program|game|app|website|dashboard|api)\b/.test(requestText) ? "CODE_GENERATION" : null
   if (!intent) {
   const intentLlm=await getModel("intent")
   const intentRes=await intentLlm.invoke(`
    You are an intent classifier.

Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
    `)
    intent=contentToText(intentRes.content).trim().replace(/^[`"']+|[`"']+$/g, "").toUpperCase()
   }
    if(intent=="CODE_GENERATION"){
        const prompt=`
        You are CortexAI Coding Agent.

Generate a complete, runnable solution—not a sketch, pseudocode, or partial snippet. Follow the language and file type in the user's request. For a request for one script, return one appropriately named file (for example, main.py for Python).
If the request is broad or missing details, choose sensible defaults and state the assumption briefly in the code or README. Do not refuse or ask a follow-up question.

Default stack:
- HTML
- CSS
- JavaScript

Use React / Next.js / Vue ONLY if explicitly requested.

Rules:

- Use semantic, accessible HTML and keyboard-friendly controls for web projects.
- Use responsive layouts, CSS variables, clear spacing, visible focus states, and useful empty/error states.
- Keep JavaScript modular and avoid inline event handlers when separate files are requested.
- Use realistic sample data and meaningful labels; never use lorem ipsum.
- Use external images only when they materially improve the result; otherwise use CSS or inline SVG so the preview works offline.
- Include all files required to run the result, including package.json or README.md when the requested stack needs setup.
- Never leave TODOs, placeholder comments, fake buttons, broken imports, or undefined variables.
- Before returning, mentally run the code and check imports, selectors, event handlers, data flow, and responsive behavior.
- For games and interactive apps, implement the complete state machine: start, active play, win/lose/draw states, score updates, reset/replay, and clear feedback.
- For Snake specifically, implement a timed game loop, keyboard and mobile controls, collision detection, food spawning, score updates, game-over handling, and restart behavior.
- For Rock Paper Scissors specifically, implement clickable choices, randomized computer choice, result evaluation, score persistence during the session, round feedback, and a reset button.
- Attach every event handler to an existing element and verify that each visible control changes the UI.
- Use DOMContentLoaded or place scripts after the markup so the app cannot fail because elements are not yet available.
- Do not claim that a feature works unless its underlying logic is included in the returned files.

IMAGES
=========================

Always use real Unsplash images.

Never use placeholders.

Return files using this exact delimiter format. Do not return JSON:

--- FILE: index.html ---
<complete file contents>
--- FILE: style.css ---
<complete file contents>
--- FILE: script.js ---
<complete file contents>

Rules:

- Start every file with the delimiter --- FILE: filename ---.
- Do not wrap the response in JSON or markdown fences.
- No explanation
- No extra text
- No \`\`\`
- Never mention intent

User Request:
${state.prompt}
        ` 
        let res=await llm.invoke(prompt)
        let files
        try {
          files=getCodeFiles(res.content, state.prompt)
        } catch (formatError) {
          const repairPrompt = [
            "Repair the following coding response for this request.",
            "Return only complete files using:",
            "--- FILE: filename.ext ---",
            "file contents",
            "--- FILE: next-file.ext ---",
            "file contents",
            "User request:",
            state.prompt,
            "Original response:",
            contentToText(res.content)
          ].join("\n")
          res=await llm.invoke(repairPrompt)
          files=getCodeFiles(res.content, state.prompt)
        }
        await deductCredits(state.userId,"coding")
        
        return {
            ...state,
            aiResponse:"Code Generated Successfully.",
            artifacts:[
                {
                    id:Date.now(),
                    type:"Project",
                    files,
                    title:state.prompt
                }
            ]
        }
    }

    const res=await llm.invoke(`
        The user's request is:

${intent}

Return Markdown only.

Never generate project files.

Use headings like:

# Overview

## Explanation

## Problems

## Improvements

## Best Practices

## Optimized Code (if needed)

User Request:

${state.prompt}
        `)

   const data=res.content   
   await deductCredits(state.userId,"coding")
   
   return {
    ...state,
    aiResponse:data,
    artifacts:[]
   }  
} catch (error) {
   console.log(error)
         const errorText=String(error?.message || error)
         const rateLimited=error?.status===429 || error?.response?.status===429 || errorText.includes("rate_limit_exceeded") || errorText.includes("Rate limit reached")
         return {
            ...state,
            aiResponse:rateLimited
              ? "The coding model is temporarily busy. Please try again in about 20 seconds."
              : error?.data?.message || "Code agent failed: " + (error?.message || "unknown error"),
            artifacts:[]
        }
}
  
}
