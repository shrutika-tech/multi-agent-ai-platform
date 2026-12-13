import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
dotenv.config()
import cors from "cors"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import protect from "./middleware/auth.middleware.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js"
import morgan from "morgan"
const port =process.env.PORT

const app=express()
const configuredFrontendOrigin = process.env.FRONTEND_URL?.replace(/^['"]|['"]$/g, "")
const localFrontendOrigins = process.env.NODE_ENV === "production" ? [] : [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
]
const allowedFrontendOrigins = [configuredFrontendOrigin, ...localFrontendOrigins].filter(Boolean)
app.use(cors({
    origin:allowedFrontendOrigins,
    credentials:true
}))
app.use(morgan("dev"))
app.use(cookieParser())
app.use("/api/auth",proxy(process.env.AUTH_SERVICE))
app.use("/api/chat",protect,proxyWithHeader(process.env.CHAT_SERVICE))
app.use("/api/agent/download", proxy(process.env.AGENT_SERVICE, {
    proxyReqPathResolver: (req) => "/download" + req.url
}))
app.use("/api/agent",protect,proxyWithHeader(process.env.AGENT_SERVICE))
app.get("/api/me",protect,getCurrentUser)
app.get("/",(req,res)=>{
    res.json({message:"hello from gateway v5"})
})

app.listen(port,()=>{
    console.log(`gateway started at ${port}`)
})
