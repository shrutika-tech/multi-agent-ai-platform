import React, { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { useDispatch, useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'
import LoadingAnimation from './LoadingAnimation'
import { setPromptDraft, truncateMessagesFrom } from '../redux/messageSlice'
import Welcome from './Welcome'
import { MODE_THEMES } from './ModeBackground'

function MessageList() {
    const {selectedConversation}=useSelector(state=>state.conversation)
    const {userData}=useSelector(state=>state.user)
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
        <motion.div key={selectedAgent} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="h-full flex items-center">
          <Welcome user={userData} agent={{ id: selectedAgent.toLowerCase(), label: selectedAgent, color: MODE_THEMES[selectedAgent]?.accent }} onPick={(prompt) => window.dispatchEvent(new CustomEvent("orbit:pick-prompt", { detail: prompt }))} />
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
