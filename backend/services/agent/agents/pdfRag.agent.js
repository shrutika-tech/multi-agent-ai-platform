import fs, { stat } from "fs"
import {PDFParse} from "pdf-parse"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { vectorStore } from "../config/vectorDb.js"
import { getModel } from "../config/llmModels.js"
import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
export const pdfRag=async (state)=>{
   try {
    await checkAgentLimit(state.userId,"pdf")
      const buffer=fs.readFileSync(state.file.path)
      const pdf=new PDFParse({
        data:buffer
      })

      const result=await pdf.getText()
      const text=String(result.text || "").replace(/\s+/g, " ").trim()
      if (!text) throw new Error("This PDF does not contain extractable text. It may be scanned or image-only.")

      const spilliter=new RecursiveCharacterTextSplitter({
        chunkSize:1000,
        chunkOverlap:200
      })

      const docs=await spilliter.createDocuments([text])
      const collectionName=`pdf-${Date.now()}`;
      const store=await vectorStore(docs,collectionName)

      const relevantDocs=await store.similaritySearch(state.prompt,5)
      const retrievedContext=relevantDocs.map(d=>d.pageContent).join("\n\n").trim()
      const isBroadRequest=/\b(summarize|summary|summarise|overview|explain the document|what is this)\b/i.test(state.prompt || "")
      const context=isBroadRequest
        ? text.slice(0, 18000)
        : retrievedContext || text.slice(0, 12000)
      
      const llm=await getModel("pdf-rag")

       const messages=[
        new SystemMessage(`You are CortexAI PDF Assistant.

Rules:

- Answer ONLY from the uploaded PDF.

- Never make up information.

- If the answer is not present in the PDF, reply:

"I couldn't find this information in the uploaded PDF."

- Use Markdown formatting.
`),

new HumanMessage(`
    Context:${context}
     Question:${state.prompt}
    `)
       ]


      const response=await llm.invoke(messages)
      await deductCredits(state.userId,"pdf")
      console.log(response)
      return {
        ...state,
        aiResponse:response.content
      }



   } catch (error) {
    console.log(error)
         return {
            ...state,
            aiResponse:error?.data?.message || `PDF analysis failed: ${error?.message || "unknown error"}`
        }
    }finally{
         if (state.file?.path) {
           try { fs.unlinkSync(state.file.path) } catch {}
         }
   }


}
