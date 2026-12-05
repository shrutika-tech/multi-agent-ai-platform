import mongoose from "mongoose"

const memorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  content: { type: String, required: true, trim: true, maxlength: 500 }
}, { timestamps: true })

memorySchema.index({ userId: 1, content: 1 }, { unique: true })

export default mongoose.model("Memory", memorySchema)
