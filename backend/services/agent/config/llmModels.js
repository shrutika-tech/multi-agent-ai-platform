import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
const groq=new ChatGroq({
    model:"openai/gpt-oss-120b"
})

const gemini=new ChatGoogleGenerativeAI({
    model:"gemini-3.8-flash"
})

export const getModel=async (agent)=>{
    switch (agent) {
        case "chat":
            return groq;
        case "search" :    
           return groq;
        case "ppt":
        case "pdf":
        case "pdf-rag":
        case "router":
        case "intent":
        case "coding":
            return groq;
        case "image":
        case "vision":
        case "imageAnalyzer": 
           return gemini;   
    
        default:
            return groq;
    }
}

