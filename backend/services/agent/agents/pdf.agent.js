import { getModel } from "../config/llmModels.js"
import { generatePdf } from "../utils/generatePdf.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { parseJsonResponse } from "../utils/parseJsonResponse.js"
import { formatAgentError } from "../utils/formatAgentError.js"
export const pdfAgent=async (state) => {
    try {
        const rate=await checkAgentLimit(state.userId,"pdf")
        
        
        const llm=await getModel("pdf")
        const onePage = state.pdfOnePage || /\bone[- ]page\b/i.test(String(state.prompt || ""))
        const requestedPageCount = Number(String(state.prompt || "").match(/\b(\d+)\s*[- ]?page(?:s)?\b/i)?.[1]) || null
        const writingRules = requestedPageCount
          ? `Create exactly ${requestedPageCount} planned pages. Generate exactly ${requestedPageCount} sections, one section per page, with a clear progression from introduction to conclusion. Keep each section short enough to fit on one A4 page.`
          : onePage
          ? "Create a concise one-page report with 3-5 short sections and no more than 5 brief points total. Keep each point to one sentence."
          : "Generate 4-8 sections. Each section should have 3-6 concise bullet points."
        const prompt=`
        You are an expert document writer.

Return ONLY valid JSON.

Do NOT return markdown.

Do NOT return explanations.

Structure:

{
"title":"",
"subtitle":"",
"sections":[
{
"heading":"",
"points":[]
}
]
}

${writingRules}

Writing quality:
- Write for a real reader, not as generic AI filler.
- Give the document a clear beginning, useful middle sections, and a practical conclusion.
- Use specific examples, consequences, recommendations, or next steps where the topic allows.
- Avoid repeated points, vague phrases such as "in today's world", and unsupported statistics.
- Keep headings short and informative; every point should add new information.

Topic:

${state.prompt}
        `

        let res=await llm.invoke(prompt)
        let data
        try {
          data=parseJsonResponse(res.content)
        } catch {
          const repair=await llm.invoke([
            "Repair this document outline into valid JSON only.",
            "Required shape: {\"title\":\"\",\"subtitle\":\"\",\"sections\":[{\"heading\":\"\",\"points\":[\"\"]}]}",
            "Return concise, complete sections with no markdown.",
            "Broken response:",
            typeof res.content === "string" ? res.content : JSON.stringify(res.content)
          ].join("\n"))
          data=parseJsonResponse(repair.content)
        }
        if (!data.title || !Array.isArray(data.sections)) {
          throw new Error("The document model returned an incomplete outline.")
        }
        if (requestedPageCount) {
          data.pdfPageCount = Math.min(Math.max(requestedPageCount, 2), 20)
          data.sections = Array.isArray(data.sections) ? data.sections.slice(0, data.pdfPageCount) : []
          while (data.sections.length < data.pdfPageCount) {
            data.sections.push({ heading: `Part ${data.sections.length + 1}`, points: ["This section requires more detail from the requested topic."] })
          }
        }
       await deductCredits(state.userId,"pdf")
        
        const pdfBuffer=await generatePdf(data)

        const filename=`pdf-${Date.now()}.pdf`
        await uploadToS3(filename,pdfBuffer,"application/pdf")

        const downloadUrl="/api/agent/download/"+encodeURIComponent(filename)

        return {
          ...state,
          aiResponse:`# PDF Generated

**${data.title}**

📥 [Download PDF](${downloadUrl})

_Download this file anytime from the link above._`
        }

    } catch (error) {
       console.log(error)
         return {
            ...state,
            aiResponse:formatAgentError(error, "PDF generation")
        }
    }
}
