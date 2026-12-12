import { getModel } from "../config/llmModels.js"
import { generatePpt } from "../utils/generatePpt.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { formatAgentError } from "../utils/formatAgentError.js"
import { parseJsonResponse } from "../utils/parseJsonResponse.js"
export const pptAgent=async (state) => {
    try {
        await checkAgentLimit(state.userId,"ppt")
        const llm=await getModel("ppt")
        const requestedSlideCount = Number(state.pptSlideCount) || Number(String(state.prompt).match(/\b(\d+)\s*[- ]?\s*slides?\b/i)?.[1]) || 8
        const totalSlideCount = Math.min(Math.max(requestedSlideCount, 3), 20)
        const contentSlideCount = totalSlideCount - 2
        const prompt=`You are a professional presentation designer.

Return ONLY valid JSON.

Format:

{
"title":"",
"subtitle":"",
"slides":[
{
"title":"",
"subtitle":"",
"points":[
"",
"",
""
],
"takeaway":""
}
]
}

Rules:

- Generate exactly ${contentSlideCount} content slides. The PowerPoint template adds a cover slide and a closing slide, making ${totalSlideCount} slides total.
- Build a clear story: context/problem, key insights, evidence or examples, approach, implications, and conclusion.
- Each slide must have a short subtitle that explains the point of the slide.
- Each slide should have exactly 3-4 concise points, each under 14 words.
- Add one strong, specific takeaway sentence per slide.
- Do not repeat the title as a bullet point.
- Prefer concrete examples, comparisons, numbers, mechanisms, and consequences over generic claims.
- The opening slide title must be compelling and the subtitle must explain the audience value.
- The final content slide must summarize recommendations or next actions.
- No markdown.
- No explanation.
- No code block.
- Return ONLY JSON.

Topic:

${state.prompt}`

const res=await llm.invoke(prompt)
const content = typeof res.content === "string"
    ? res.content
    : res.content?.map?.((part) => part.text || "").join("") || ""
const cleanedContent = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
const jsonStart = cleanedContent.indexOf("{")
const jsonEnd = cleanedContent.lastIndexOf("}")
const jsonContent = jsonStart >= 0 && jsonEnd > jsonStart
    ? cleanedContent.slice(jsonStart, jsonEnd + 1)
    : cleanedContent
let data
try {
    data=parseJsonResponse(jsonContent)
} catch {
    const repair=await llm.invoke([
        "Repair this presentation outline into valid JSON only.",
        "Required shape: {\"title\":\"\",\"subtitle\":\"\",\"slides\":[{\"title\":\"\",\"subtitle\":\"\",\"points\":[\"\"],\"takeaway\":\"\"}]}",
        "Return exactly " + contentSlideCount + " content slides.",
        "Broken response:",
        cleanedContent
    ].join("\n"))
    data=parseJsonResponse(repair.content)
}
if (!data.title || !Array.isArray(data.slides) || data.slides.length === 0) {
    throw new Error("The AI returned an incomplete presentation outline.")
}
data.slides = data.slides.map((slide) => ({
    title: slide.title || "Key Takeaways",
    subtitle: slide.subtitle || "The key idea and why it matters",
    points: Array.isArray(slide.points) ? slide.points.filter((point) => typeof point === "string") : []
    ,takeaway: slide.takeaway || "The evidence points to a practical opportunity for action."
}))
while (data.slides.length < contentSlideCount) {
    data.slides.push({
        title: "Key Takeaway " + (data.slides.length + 1),
        subtitle: "A practical conclusion",
        points: ["Apply the insight to the next decision.", "Measure the result and iterate.", "Keep the user outcome visible."],
        takeaway: "Consistent execution turns the insight into progress."
    })
}
data.slides = data.slides.slice(0, contentSlideCount)
data.subtitle = data.subtitle || `A concise, evidence-led presentation about ${data.title}`
await deductCredits(state.userId,"ppt")
const ppt=await generatePpt(data)
const buffer=await ppt.write({
    outputType:"nodebuffer"
})

const filename=`ppt-${Date.now()}.pptx`

await uploadToS3(filename,buffer,"application/vnd.openxmlformats-officedocument.presentationml.presentation")
const downloadUrl="/api/agent/download/"+encodeURIComponent(filename)

return {
    ...state,
    pptOutline:data,
    aiResponse:`# ✅ Presentation Generated

**${data.title}**

📥 [Download PPT](${downloadUrl})

_Download this file anytime from the link above._`
}

    } catch (error) {
        console.log(error)
         return {
            ...state,
            aiResponse:error instanceof SyntaxError
                ? "The AI returned an unreadable slide outline. Please try again."
                : formatAgentError(error, "PowerPoint generation")
        }
       

       
    }
}
