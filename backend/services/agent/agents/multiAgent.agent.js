import { searchAgent } from "./search.agent.js"
import { chatAgent } from "./chat.agent.js"
import { pptAgent } from "./ppt.agent.js"
import { pdfAgent } from "./pdf.agent.js"
import { visionAgent } from "./vision.agent.js"
import { codingAgent } from "./coding.agent.js"

const RUN_ORDER = ["search", "chat", "ppt", "pdf", "image", "coding"]

const textOf = (value) => typeof value === "string"
  ? value
  : Array.isArray(value)
    ? value.map((part) => part?.text || "").join("\n")
    : ""

const resultsOf = (searchResults) => {
  if (Array.isArray(searchResults)) return searchResults
  if (Array.isArray(searchResults?.results)) return searchResults.results
  return []
}

const formatSources = (searchResults) => resultsOf(searchResults)
  .filter((item) => item?.url)
  .slice(0, 5)
  .map((item) => `- [${item.title || item.url}](${item.url})`)
  .join("\n")

const isFailure = (agentName, result) => {
  const answer = textOf(result?.aiResponse)
  if (agentName === "search") return resultsOf(result.searchResults).length === 0
  if (!answer) return true
  if (agentName === "ppt") return !result.pptOutline?.slides?.length
  if (agentName === "coding") return !result.artifacts?.length
  if (agentName === "image") return !answer.includes("Download Image")
  if (agentName === "pdf") return !answer.includes("PDF Generated")
  return /could not generate|temporary model error|failed:/i.test(answer)
}

const safelyRun = async (name, run, state) => {
  try {
    let result
    for (let attempt = 0; attempt < 2; attempt += 1) {
      result = await run(state)
      const message = textOf(result?.aiResponse)
      const retryableRateLimit = /rate_limit_exceeded|tokens per minute\s*\(tpm\)/i.test(message)
      if (attempt === 0 && retryableRateLimit) {
        await new Promise((resolve) => setTimeout(resolve, 3500))
        continue
      }
      break
    }
    return { name, result, ok: !isFailure(name, result) }
  } catch (error) {
    return {
      name,
      ok: false,
      result: { aiResponse: `${name} agent failed: ${error?.message || "unknown error"}` },
    }
  }
}

export const multiAgentAgent = async (state) => {
  const plan = state.multiAgentPlan || {}
  const tasks = plan.sections || {}
  const topic = tasks.search || state.prompt
  const runs = {}
  let currentState = { ...state }

  for (const name of RUN_ORDER) {
    if (!tasks[name]) continue

    let taskPrompt = tasks[name]
    if (name === "search") {
      taskPrompt = tasks.search || topic
    } else if (name === "chat") {
      taskPrompt = `${tasks.chat || `Summarise the search results into ${plan.pointCount || 5} key points.`}\n\nOriginal topic: ${topic}`
    } else if (name === "ppt") {
      const points = runs.chat?.result?.aiResponse || "No verified summary was produced. State that the search information is unavailable and do not invent facts."
      taskPrompt = `${tasks.ppt}\n\nUse these search-based key points:\n${points}\n\nSearch sources:\n${formatSources(runs.search?.result?.searchResults) || "No source links were returned."}`
    } else if (name === "pdf") {
      const points = runs.chat?.result?.aiResponse || "No verified summary was produced. State that the search information is unavailable and do not invent facts."
      taskPrompt = `${tasks.pdf}\n\nUse these search-based key points:\n${points}\n\nSearch sources:\n${formatSources(runs.search?.result?.searchResults) || "No source links were returned."}`
    } else if (name === "image") {
      taskPrompt = tasks.image
    } else if (name === "coding") {
      const points = runs.chat?.result?.aiResponse || "No verified summary was produced. Do not invent facts."
      taskPrompt = `${tasks.coding}\n\nUse these key points:\n${points}`
    }

    const stepState = {
      ...currentState,
      prompt: taskPrompt,
      ...(name === "ppt" && plan.slideCount ? { pptSlideCount: plan.slideCount } : {}),
      ...(name === "pdf" ? { pdfOnePage: plan.pdfOnePage } : {}),
    }

    const runner = {
      search: searchAgent,
      chat: chatAgent,
      ppt: pptAgent,
      pdf: pdfAgent,
      image: visionAgent,
      coding: codingAgent,
    }[name]

    if (name === "chat") {
      stepState.searchResults = resultsOf(runs.search?.result?.searchResults).map((item) => ({
        title: item.title || "Untitled source",
        url: item.url || "",
        content: String(item.content || item.rawContent || item.raw_content || "").slice(0, 1200),
      }))
    }
    const outcome = await safelyRun(name, runner, stepState)
    runs[name] = outcome
    currentState = { ...currentState, ...outcome.result }
  }

  const sections = ["# Multi-agent results"]
  const searchResult = runs.search?.result?.searchResults
  if (tasks.search) {
    const sources = formatSources(searchResult)
    const found = resultsOf(searchResult).length
    sections.push(`## Search agent — ${runs.search?.ok ? "completed" : "failed"}\n${runs.search?.ok ? `Found ${found} results.` : textOf(runs.search?.result?.aiResponse) || "No results were returned."}${sources ? `\n\nSources:\n${sources}` : ""}`)
  }
  if (tasks.chat) sections.push(`## Chat agent — ${runs.chat?.ok ? "completed" : "failed"}\n${textOf(runs.chat?.result?.aiResponse) || "No summary was returned."}`)
  if (tasks.ppt) sections.push(`## PPT agent — ${runs.ppt?.ok ? "completed" : "failed"}\n${textOf(runs.ppt?.result?.aiResponse) || "No presentation result was returned."}`)
  if (tasks.pdf) sections.push(`## PDF agent — ${runs.pdf?.ok ? "completed" : "failed"}\n${textOf(runs.pdf?.result?.aiResponse) || "No PDF result was returned."}`)
  if (tasks.image) sections.push(`## Image agent — ${runs.image?.ok ? "completed" : "failed"}\n${textOf(runs.image?.result?.aiResponse) || "No image result was returned."}`)
  if (tasks.coding) {
    const files = runs.coding?.result?.artifacts?.flatMap((artifact) => artifact.files || []) || []
    sections.push(`## Coding agent — ${runs.coding?.ok ? "completed" : "failed"}\n${runs.coding?.ok ? `Created ${files.length} code file${files.length === 1 ? "" : "s"}. The files are attached to this reply.` : textOf(runs.coding?.result?.aiResponse) || "No code result was returned."}`)
  }

  const artifacts = Object.values(runs).flatMap((run) => run.result?.artifacts || [])
  return {
    ...state,
    aiResponse: sections.join("\n\n"),
    images: runs.search?.result?.images || state.images,
    artifacts,
    agentResults: runs,
  }
}
