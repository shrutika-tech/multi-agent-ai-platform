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
        const writingRules = onePage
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

Topic:

${state.prompt}
        `

        const res=await llm.invoke(prompt)
        const data=parseJsonResponse(res.content)
       await deductCredits(state.userId,"pdf")
        
        const pdfBuffer=await generatePdf(data)

        const filename=`pdf-${Date.now()}.pdf`
        await uploadToS3(filename,pdfBuffer,"application/pdf")

        const downloadUrl=await getFromS3(filename,24*60)

        return {
          ...state,
          aiResponse:`# PDF Generated

**${data.title}**

📥 [Download PDF](${downloadUrl})

_Link expires in 10 minutes._`
        }

    } catch (error) {
       console.log(error)
         return {
            ...state,
            aiResponse:formatAgentError(error, "PDF generation")
        }
    }
}
