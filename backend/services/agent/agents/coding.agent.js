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
    if (Array.isArray(parsed?.files) && parsed.files.length) return parsed.files
  } catch {
    // Some model responses contain code without following the requested JSON format.
  }

  const text = contentToText(content).trim()
  const fencedCode = text.match(/```(?:[\w+-]+)?\s*([\s\S]*?)```/)
  const code = fencedCode?.[1]?.trim() || text
  const asksForPython = /\bpython\b|\.py\b/i.test(userPrompt)
  const looksLikePython = /^(?:#!.*python|\s*(?:import\s+|from\s+\S+\s+import\s+|def\s+\w+|class\s+\w+|print\s*\(|if\s+__name__\s*==))/m.test(code)

  if (asksForPython && looksLikePython) {
    return [{ name: "main.py", content: code }]
  }

  throw new Error("The coding model did not return a code file. Try a more specific request, such as ‘Write a Python program that adds two numbers.’")
}

export const codingAgent=async (state) => {
try {
   await checkAgentLimit(state.userId,"coding")
   const intentLlm=await getModel("intent")
   const llm=await getModel("coding")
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
    const intent=String(intentRes.content).trim().replace(/^[`"']+|[`"']+$/g, "").toUpperCase()
    if(intent=="CODE_GENERATION"){
        const prompt=`
        You are CortexAI Coding Agent.

Generate the requested code or project. Follow the language and file type in the user's request. For a request for one script, return one appropriately named file (for example, main.py for Python).
If the request is broad or missing details, make a small, useful example in the requested language and state the assumption in a code comment. Do not refuse or ask a follow-up question.

Default stack:
- HTML
- CSS
- JavaScript

Use React / Next.js / Vue ONLY if explicitly requested.

Rules:

- Responsive
- Modern UI
- CSS Variables
- Flexbox/Grid
- Smooth Scroll
- Hover Effects
- Beautiful spacing
- Single page unless user asks otherwise.

IMAGES
=========================

Always use real Unsplash images.

Never use placeholders.

Return ONLY valid JSON.

Schema:

{
  "files":[
    {
      "name":"index.html",
      "content":"..."
    },
    {
      "name":"style.css",
      "content":"..."
    },
    {
      "name":"script.js",
      "content":"..."
    }
  ]
}

Rules:

- Output must start with {
- Output must end with }
- No markdown
- No explanation
- No extra text
- No \`\`\`
- Never mention intent

User Request:
${state.prompt}
        ` 
        const res=await llm.invoke(prompt)
        const files=getCodeFiles(res.content, state.prompt)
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
         return {
            ...state,
            aiResponse:error?.data?.message || `Code agent failed: ${error?.message || "unknown error"}`,
            artifacts:[]
        }
}
  
}
