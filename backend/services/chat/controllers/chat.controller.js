import Conversation from "../models/coversation.model.js"
import Message from "../models/message.model.js"
import mongoose from "mongoose"
import redis from "../../../shared/redis/redis.js"
import Memory from "../models/memory.model.js"

export const getMemories=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    const memories=await Memory.find({userId}).sort({createdAt:-1}).lean()
    return res.status(200).json(memories)
  } catch (error) {
    console.error("get memories error",error)
    return res.status(500).json({message:"Could not load memories."})
  }
}

export const saveMemory=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    const content=typeof req.body.content === "string" ? req.body.content.trim() : ""
    if(!content || content.length > 500){
      return res.status(400).json({message:"Memory must be between 1 and 500 characters."})
    }
    const memory=await Memory.findOneAndUpdate(
      {userId,content},
      {$setOnInsert:{userId,content}},
      {new:true,upsert:true,setDefaultsOnInsert:true}
    )
    return res.status(200).json(memory)
  } catch (error) {
    console.error("save memory error",error)
    return res.status(500).json({message:"Could not save this memory."})
  }
}

export const deleteMemory=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    const {id}=req.params
    if(!mongoose.isValidObjectId(id)) return res.status(400).json({message:"Invalid memory id."})
    const memory=await Memory.findOneAndDelete({_id:id,userId})
    if(!memory) return res.status(404).json({message:"Memory not found."})
    return res.status(200).json({message:"Memory deleted."})
  } catch (error) {
    console.error("delete memory error",error)
    return res.status(500).json({message:"Could not delete this memory."})
  }
}

export const createConversation=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    console.log("userId",userId)
    const conversation=await Conversation.create({
        userId:userId
    })

    return res.status(200).json(conversation)
  } catch (error) {
     return res.status(500).json({message:`create conversation error ${error}`})
  }
}

export const getConversations=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    console.log("userId",userId)
    const conversations=await Conversation.find({
        userId:userId
    }).sort({updatedAt:-1})

    return res.status(200).json(conversations)
  } catch (error) {
     return res.status(500).json({message:`get conversation error ${error}`})
  }
}

export const deleteConversation=async (req,res) => {
  try {
    const userId=req.headers["x-user-id"]
    const {id}=req.params
    if(!mongoose.isValidObjectId(id)){
      return res.status(400).json({message:"Invalid conversation id."})
    }

    const conversation=await Conversation.findOne({_id:id,userId})
    if(!conversation){
      return res.status(404).json({message:"Chat not found."})
    }

    await Promise.all([
      Message.deleteMany({conversationId:id}),
      redis.del(`messages-${id}`)
    ])
    await conversation.deleteOne()

    return res.status(200).json({message:"Chat deleted."})
  } catch (error) {
    console.error("delete conversation error",error)
    return res.status(500).json({message:"Could not delete this chat."})
  }
}

export const updateConversation=async (req,res) => {
  try {
    const {id,title}=req.body
    const conversation=await Conversation.findByIdAndUpdate(id,{
        title
    })

    return res.status(200).json(conversation)
  } catch (error) {
     return res.status(500).json({message:`update conversation error ${error}`})
  }
}

export const saveMessage=async (req,res) => {
    try {
        const {conversationId,role,content,images,artifacts,attachmentName}=req.body
        const message=await Message.create({
            conversationId,
            content,
            role,
            attachmentName,
            images,
            artifacts
        })
        return res.status(200).json(message)
    } catch (error) {
        return res.status(500).json({message:`save message error ${error}`})
    }
}

export const getMessages=async (req,res) => {
    try {
        
        const messages=await Message.find({
            conversationId:req.params.conversationId   
        })
        return res.status(200).json(messages)
    } catch (error) {
        return res.status(500).json({message:`get messages error ${error}`})
    }
}


