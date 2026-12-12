import axios from "axios"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
import { formatAgentError } from "../utils/formatAgentError.js"
export const visionAgent=async (state) => {

    try {
        await checkAgentLimit(state.userId,"image")
    const prompt=String(state.prompt || "").trim()
    if (!prompt) throw new Error("Please describe the image you want to create.")

const imageRes=await axios.post(
    "https://generativelanguage.googleapis.com/v1/models/gemini-nano-banana-2.1:generateContent",
    {
        contents:[{parts:[{text:`Create one polished, high-quality vertical poster for this request. Use a clear visual hierarchy and legible text. Request: ${prompt}`}]}],
        generationConfig:{
            responseModalities:["TEXT","IMAGE"],
            imageConfig:{aspectRatio:"2:3",imageSize:"1K"}
        }
    },
    {
        headers:{"x-goog-api-key":process.env.GOOGLE_API_KEY,"Content-Type":"application/json"},
        timeout:120000
    }
)
const imagePart=imageRes.data?.candidates?.flatMap(candidate=>candidate.content?.parts || [])
    .find(part=>part.inlineData?.data)
if (!imagePart?.inlineData?.data) {
    const detail=imageRes.data?.promptFeedback?.blockReason || imageRes.data?.candidates?.[0]?.finishReason
    throw new Error(detail ? `Google could not create this image (${detail}). Try a different prompt.` : "Google returned no image. Please try again.")
}
const contentType=imagePart.inlineData.mimeType || "image/png"
const buffer=Buffer.from(imagePart.inlineData.data,"base64")
const extension=contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1] || "png"
const filename=`image-${Date.now()}.${extension}`

await uploadToS3(filename,buffer,contentType)
const downloadUrl="/api/agent/download/"+encodeURIComponent(filename)
await deductCredits(state.userId,"vision")

return {
    ...state,
    images: [downloadUrl],
    aiResponse:`
![Generated Image](${downloadUrl})

📥 [Download Image](${downloadUrl})

_Download this image anytime from the link above._`
}
    } catch (error) {
       console.error("Image generation failed:",error?.response?.data?.error?.message || error?.response?.data?.message || error?.message)
         return {
            ...state,
            aiResponse:formatAgentError(error, "Image generation")
        }
    }
   


}
