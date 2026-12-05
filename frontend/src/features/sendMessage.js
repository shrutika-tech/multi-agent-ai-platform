
import api from '../../utils/axios'

async function sendMessage(payload) {
 try {
    const {data}=await api.post("/api/agent/chat",payload)
    return data
 } catch (error) {
    console.error("Agent request failed:", error)
    return {
      answer: error.response?.data?.message || "Could not reach the agent service. Please try again.",
      images: [],
      artifacts: []
    }
 }
}

export default sendMessage
