import { pptAgent } from "./ppt.agent.js"
import { visionAgent } from "./vision.agent.js"

const toOutlineText = (outline) => {
  if (!outline?.slides?.length) return "The PPT agent could not create the outline."

  const items = [
    `1. **${outline.title}** — title and introduction`,
    ...outline.slides.map((slide, index) => `${index + 2}. **${slide.title}** — ${slide.points?.slice(0, 2).join("; ") || "main ideas and examples"}`),
    `${outline.slides.length + 2}. **Thank You** — recap and discussion`
  ]
  return items.join("\n")
}

export const multiOutputAgent = async (state) => {
  let presentation
  try {
    presentation = await pptAgent(state)
  } catch (error) {
    presentation = { aiResponse: `PowerPoint agent failed: ${error.message}` }
  }

  const outline = presentation?.pptOutline
  const topic = outline?.title || "the requested topic"
  const slideTopics = outline?.slides?.map((slide) => slide.title).filter(Boolean).join(", ")
  const posterPrompt = `Create a matching portrait poster for "${topic}". Keep it modern, student-friendly, and consistent with a clean PowerPoint design using deep blue, white, and subtle violet. Use a clear central visual and include imagery about: ${slideTopics || state.prompt}. Keep any text short and legible.`

  let poster
  try {
    poster = await visionAgent({ ...state, prompt: posterPrompt })
  } catch (error) {
    poster = { aiResponse: `Vision agent failed: ${error.message}` }
  }

  return {
    ...state,
    aiResponse: `# Your presentation materials\n\n## Suggested outline\n${toOutlineText(outline)}\n\n## PowerPoint agent\n${presentation?.aiResponse || "PowerPoint agent did not return a result."}\n\n## Vision agent\n${poster?.aiResponse || "Vision agent did not return a result."}`
  }
}
