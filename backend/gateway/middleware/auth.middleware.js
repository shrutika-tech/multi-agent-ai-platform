import redis from "../../shared/redis/redis.js"

const protect=async (req,res,next) => {
    try {
        const sessionId=req.cookies?.session
        if(!sessionId){
            const guestId=req.headers["x-guest-id"]
            if(guestId && /^guest-[a-f0-9-]{16,80}$/i.test(guestId)){
                req.user={userId:guestId,guest:true}
                return next()
            }
            return res.status(400).json({message:"unauthorized"})
        }
        const session=await redis.get(`session-${sessionId}`)
        console.log(session)
        if(!session){
            return res.status(400).json({message:"session expired"})
        }
        req.user=JSON.parse(session)
        next()
       
    } catch (error) {
        return res.status(500).json({message:`protect error ${error}`})
    }
}

export default protect
