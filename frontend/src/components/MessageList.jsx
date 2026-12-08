import React, { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { useDispatch, useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'
import LoadingAnimation from './LoadingAnimation'
import ModeIllustration from './ModeIllustration'
import { setPromptDraft, truncateMessagesFrom } from '../redux/messageSlice'

function MessageList() {
    const {selectedConversation}=useSelector(state=>state.conversation)
    const {messages,isLoading,selectedAgent}=useSelector(state=>state.message)
    const dispatch=useDispatch()
    const bottemRef=useRef(null)
   
   useEffect(()=>{
       requestAnimationFrame(()=>{
        bottemRef?.current?.scrollIntoView({
          behavior:"smooth",
          block:"end"
        })
       })
   },[messages?.length,isLoading])


  return (
    <div className='flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
      
      {messages.length==0 || !selectedConversation ?(
        <motion.div key={selectedAgent} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: "easeOut" }} className="h-full flex flex-col items-center justify-center gap-4 text-center">
           <ModeIllustration mode={selectedAgent} />
           <div className='flex flex-col gap-1.5'>
               <h1 className='text-[20px] font-semibold text-slate-200 tracking-tight'>{selectedAgent === "Auto" ? "CortexAI" : `${selectedAgent} workspace`}</h1>
               <p className='text-[17px] font-semibold text-slate-300 tracking-tight'>{selectedAgent === "Coding" ? "Build, debug, and preview complete projects." : selectedAgent === "PPT" ? "Turn an idea into a polished presentation." : selectedAgent === "PDF" ? "Create documents or ask questions about files." : selectedAgent === "Vision" ? "Create a visual or analyze an uploaded image." : selectedAgent === "Search" ? "Research a topic with current sources." : "How can I help you?"}</p>
               <p className='text-[17px] text-slate-500 max-w-[380px] leading-relaxed'>{selectedAgent === "Coding" ? "Describe what you want to build, fix, or improve." : selectedAgent === "PPT" ? "Describe your audience, topic, and the story you want to tell." : selectedAgent === "PDF" ? "Create a document or upload a file to work with." : selectedAgent === "Vision" ? "Describe the image you want to create or upload one to analyze." : selectedAgent === "Search" ? "Ask a research question and get current, source-backed results." : "Ask me anything — code, ideas, explanations, or just a quick question."}</p>
           </div>
           <div className='flex flex-wrap justify-center gap-2 mt-1'>
            {(selectedAgent === "Coding" ? ["Build a finance dashboard", "Debug my Python code", "Create a REST API"] : selectedAgent === "PPT" ? ["Create a startup pitch deck", "Make a project presentation", "Turn this topic into slides"] : selectedAgent === "PDF" ? ["Create a project report", "Make a one-page summary", "Generate a professional document"] : selectedAgent === "Vision" ? ["Create a product poster", "Design a conference banner", "Make a social media visual"] : selectedAgent === "Search" ? ["Research current AI trends", "Compare cloud providers", "Find recent cybersecurity news"] : selectedAgent === "Chat" ? ["Explain a difficult concept simply", "Help me plan my week", "Summarize this text"] : ["Explain a difficult concept simply", "Help me plan my week", "What can you help me with?"]).map((s)=>(
              <button key={s} type="button" onClick={()=>dispatch(setPromptDraft(s))} className='text-[16px] text-slate-300 bg-white/[0.04] border border-white/[0.07] px-4 py-2 rounded-lg hover:-translate-y-1 hover:bg-indigo-500/15 hover:border-indigo-400/30 hover:text-white hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-200 cursor-pointer'>
                {s}
              </button>
            ))}
           </div>
        </motion.div>
      ):
      <div className='space-y-5'>

        {messages?.map((msg,i)=>(
            <motion.div key={msg?._id || `${msg?.role}-${i}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: Math.min(i * 0.025, 0.2), ease: "easeOut" }}>
               <MessageBubble
                 role={msg?.role}
                 content={msg?.content}
                 attachmentName={msg?.attachmentName}
                 images={msg.images || []}
                 onEdit={(text) => {
                   dispatch(truncateMessagesFrom(i))
                   dispatch(setPromptDraft(text))
                 }}
               /> 
            </motion.div>
        ))}

        {isLoading && <LoadingAnimation/>}

        
      </div>
      }
      <div ref={bottemRef}/>
    </div>
  )
}

export default MessageList
