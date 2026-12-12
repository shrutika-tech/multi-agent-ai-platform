import axios from "axios"

export const deductCredits=async (userId,agent)=>{
    try {
       if (String(userId || "").startsWith("guest-")) return { guest: true, charged: false }
       const {data}=await axios.post(`${process.env.AUTH_SERVICE}/deduct-credits`,{userId,agent})
       return data
    } catch (error) {
        console.log(error)
        return null
    }
}
