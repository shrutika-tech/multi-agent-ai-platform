import express from "express"
import { createConversation, deleteConversation, getConversations, getMessages, saveMessage, updateConversation, getMemories, saveMemory, deleteMemory } from "../controllers/chat.controller.js"

const router=express.Router()

router.get("/create-conversation",createConversation)
router.get("/get-conversations",getConversations)
router.delete("/delete-conversation/:id",deleteConversation)
router.post("/update-conversation",updateConversation)
router.post("/save-message",saveMessage)
router.get("/get-messages/:conversationId",getMessages)
router.get("/memories",getMemories)
router.post("/memories",saveMemory)
router.delete("/memories/:id",deleteMemory)
export default router
