import { getModel } from "../config/llmModels.js"
import { generatePpt } from "../utils/generatePpt.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { formatAgentError } from "../utils/formatAgentError.js"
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
"points":[
"",
"",
"",
""
]
}
]
}

Rules:

- Generate exactly ${contentSlideCount} content slides. The PowerPoint template adds a cover slide and a closing slide, making ${totalSlideCount} slides total.
- Each slide should have 4-6 concise bullet points.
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
const data=JSON.parse(jsonContent)
if (!data.title || !Array.isArray(data.slides) || data.slides.length === 0) {
    throw new Error("The AI returned an incomplete presentation outline.")
}
data.slides = data.slides.map((slide) => ({
    title: slide.title || "Key Takeaways",
    points: Array.isArray(slide.points) ? slide.points.filter((point) => typeof point === "string") : []
}))
await deductCredits(state.userId,"ppt")
const ppt=await generatePpt(data)
const buffer=await ppt.write({
    outputType:"nodebuffer"
})

const filename=`ppt-${Date.now()}.pptx`

await uploadToS3(filename,buffer,"application/vnd.openxmlformats-officedocument.presentationml.presentation")
const downloadUrl=await getFromS3(filename,24*60*60)

return {
    ...state,
    pptOutline:data,
    aiResponse:`# ✅ Presentation Generated

**${data.title}**

📥 [Download PPT](${downloadUrl})

_Link expires in 10 minutes._`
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
