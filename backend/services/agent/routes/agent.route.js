import express from "express"
import { agent } from "../controllers/agent.controller.js"
import multer from "../config/multer.js"
import { getFromS3 } from "../utils/getFromS3.js"

const router=express.Router()

router.post("/chat",multer.single("file"),agent)
router.get("/download/:filename", async (req, res, next) => {
  try {
    const filename = decodeURIComponent(req.params.filename)
    const url = await getFromS3(filename, 60 * 60)
    return res.redirect(url)
  } catch (error) {
    next(error)
  }
})

export default router
