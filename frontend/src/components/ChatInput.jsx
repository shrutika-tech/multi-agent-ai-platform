import { Code2, FileText, Globe, ImageIcon, MessageSquare, Mic, MicOff, Paperclip, Presentation, Send, X, Zap } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import sendMessage from '../features/sendMessage'
import { useDispatch, useSelector } from 'react-redux'
import { addMessage, clearPromptDraft, setArtifacts, setIsLoading, setMessages, setSelectedAgent } from '../redux/messageSlice'
import { createConversation } from '../features/createConversation'
import { addConversation, setConvTitle, setSelectedConversation } from '../redux/conversationSlice'
import { updateConversation } from '../features/updateConversation'
import { useRef } from 'react'


function ChatInput() {
  const [value, setValue] = useState("")
  const { selectedConversation } = useSelector(state => state.conversation)
  const { messages, isLoading, selectedAgent } = useSelector(state => state.message)
  const [selectedFile, setSelectedFile] = useState(null)
  const [listening, setListening] = useState(false)
  const [micError, setMicError] = useState("")
  const [agentToast, setAgentToast] = useState("")
  const recognitionRef = useRef(null)
  const fileRef = useRef(null)
  const promptRef = useRef(null)
  const composerFormRef = useRef(null)
  const dispatch = useDispatch()
  const promptDraft = useSelector(state => state.message.promptDraft)

  useEffect(() => {
    if (!promptDraft) return
    setValue(promptDraft)
    dispatch(clearPromptDraft())
    promptRef.current?.focus()
  }, [promptDraft, dispatch])

  useEffect(() => {
    const textarea = promptRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [value])

  useEffect(() => {
    const selectPrompt = (event) => {
      const prompt = event.detail
      if (typeof prompt !== "string") return
      setValue(prompt)
      requestAnimationFrame(() => {
        const textarea = promptRef.current
        if (!textarea) return
        textarea.focus()
        textarea.style.height = "auto"
        textarea.style.height = `${textarea.scrollHeight}px`
      })
    }
    window.addEventListener("orbit:pick-prompt", selectPrompt)
    return () => window.removeEventListener("orbit:pick-prompt", selectPrompt)
  }, [])


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = ""
      for (let index = event.resultIndex; index < event.results.length; index++) {
        transcript += event.results[index][0].transcript
      }
      if (transcript.trim()) setValue((current) => `${current}${current ? " " : ""}${transcript.trim()}`)
    }

    recognition.onstart = () => {
      setMicError("")
      setListening(true)
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognition.onerror = (event) => {
      setListening(false)
      const messages = {
        "not-allowed": "Microphone permission was blocked. Allow microphone access in your browser.",
        "audio-capture": "No microphone was detected. Check your microphone connection.",
        "no-speech": "No speech detected. Try speaking closer to the microphone.",
        "network": "Speech recognition needs an internet connection in this browser."
      }
      setMicError(messages[event.error] || `Microphone error: ${event.error}`)
    }

    recognitionRef.current = recognition
  }, [])

  const toggleMic = async () => {
    if (!recognitionRef.current) {
      setMicError("Voice typing is not supported in this browser. Use Chrome or Edge.")
      return
    }
    if (listening) {
      recognitionRef.current.stop()
      setListening(false)
    } else {
      setMicError("")
      try {
        if (navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          stream.getTracks().forEach(track => track.stop())
        }
        const recognition = recognitionRef.current
        try {
          recognition.abort()
        } catch {}
        window.setTimeout(() => {
          try {
            recognition.start()
          } catch {
            setMicError("Voice typing is still resetting. Please click the mic again.")
          }
        }, 180)
      } catch (error) {
        if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
          setMicError("Microphone permission is blocked. Allow it for localhost, then refresh.")
        } else if (error.name === "NotFoundError") {
          setMicError("No microphone was detected. Connect a microphone and try again.")
        } else {
          setMicError("Could not start voice typing. Try Chrome or Edge.")
        }
      }
    }

  }








  const handleSendMessage = async () => {
    const prompt = value.trim()
    if (!prompt || isLoading) return
    dispatch(setIsLoading(true))
    try {
      let conversation = selectedConversation
      if (!conversation) {
        const conv = sessionStorage.getItem('cortex_guest_id')
          ? { _id: crypto.randomUUID(), title: 'New Chat', guest: true }
          : await createConversation()
        if (!conv?._id) throw new Error('Could not start a new chat. Please try again.')
        dispatch(setMessages([]))
        dispatch(setSelectedConversation(conv))
        dispatch(addConversation(conv))
        conversation = conv
      }

      if (conversation.title === "New Chat" && !conversation.guest) {
        await updateConversation({ id: conversation._id, title: prompt })
        dispatch(setConvTitle({ conversationId: conversation._id, title: prompt.slice(0, 40) }))
      }

      const formData = new FormData()
      formData.append("prompt", prompt)
      formData.append("conversationId", conversation._id)
      formData.append("agent", selectedAgent.toLowerCase())
      if (selectedFile) formData.append("file", selectedFile)

      dispatch(addMessage({ role: "user", content: prompt, attachmentName: selectedFile?.name }))
      setValue("")
      setSelectedFile(null)
      if (fileRef.current) fileRef.current.value = ""
      const data = await sendMessage(formData)
      if (!data?.answer) throw new Error(data?.error || 'The agent returned no answer. Please try again.')
      dispatch(setArtifacts(data.artifacts || []))
      dispatch(addMessage({ role: "assistant", content: data.answer, images: data.images || [] }))
    } catch (error) {
      dispatch(addMessage({ role: "assistant", content: error?.response?.data?.error || error?.message || 'Something went wrong. Please try again.' }))
    } finally {
      dispatch(setIsLoading(false))
    }
  }

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto"
    },

    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat"
    },

    {
      id: "coding",
      icon: Code2,
      label: "Coding"
    },

    {
      id: "pdf",
      icon: FileText,
      label: "PDF"
    },

    {
      id: "ppt",
      icon: Presentation,
      label: "PPT"
    },

    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision"
    },

    {
      id: "search",
      icon: Globe,
      label: "Search"
    }

  ]

  return (
    <div ref={composerFormRef} className='w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-transparent'>
      {agentToast && <div role='status' className='pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-xl border border-white/10 bg-[#171923]/95 px-4 py-2.5 text-sm font-medium text-slate-100 shadow-2xl shadow-black/30 backdrop-blur-xl animate-[toastIn_.25s_ease-out]'>{agentToast}</div>}
      <div className='glass-raised flex flex-col gap-2 rounded-2xl px-4 pt-3.5 pb-3'>

      <div className='flex w-full gap-2 pr-1 flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.label
            const Icon = agent.icon
            return (
              <div
                onClick={() => {
                  dispatch(setSelectedAgent(agent.label))
                  setAgentToast(`${agent.label} workspace selected`)
                  window.clearTimeout(window.__agentToastTimer)
                  window.__agentToastTimer = window.setTimeout(() => setAgentToast(""), 1800)
                }}
                className={`
            flex-shrink-0
            cursor-pointer
            inline-flex
            items-center
            gap-1.5
            px-3
            py-2
            rounded-full
            text-sm
            font-medium
            border
            transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-95

            ${isActive
                    ? (agent.label === "Chat"
                      ? "bg-[#526ea8] text-[#f0f1f7] border-transparent shadow-[0_1px_8px_rgba(82,110,168,.26)]"
                      : agent.label === "Auto"
                        ? "bg-[#9a6b91] text-[#f7eef5] border-transparent shadow-[0_1px_8px_rgba(154,107,145,.26)]"
                        : "bg-[#6a6fd6] text-[#0b0b14] border-transparent shadow-[0_1px_8px_rgba(106,111,214,.22)]")
                    : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.07]"
                  }
          `}>

                <Icon size={14}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-500"
                  } />

                {agent.label}

              </div>
            )

          })}
        </div>

        {
          selectedFile && <div className='my-3'>

            <div className='inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2'>
              {
                selectedFile?.type === "application/pdf" ? <FileText size={16}

                  className="text-red-400"
                /> : selectedFile.type.startsWith("image/") && <img src={URL.createObjectURL(selectedFile)} className="h-10 w-10 rounded-xl object-cover mt-3"
                />
              }

              <div>
                <p className='text-sm text-white'>
                  {selectedFile?.name}
                </p>
                <p className='text-[0.875rem] text-slate-400'>
                  {Math.ceil(selectedFile.size)}KB
                </p>

              </div>
              <button className='ml-2' onClick={() => { setSelectedFile(null); fileRef.current.value = "" }}><X size={14} className='text-slate-500 hover:text-white' /></button>
            </div>


          </div>
        }


        <textarea
          ref={promptRef}
          placeholder='Ask Anything...'
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleSendMessage()
            }
          }}
          value={value}
          className="w-full bg-transparent outline-none resize-none text-[1.1667rem] text-slate-200 placeholder:text-slate-400 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={3}
        />
        {micError && <p className='text-sm text-amber-200 px-1'>{micError}</p>}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-1'>

            <input type="file" accept='.pdf,image/*' hidden ref={fileRef} onChange={(e) => {
              const file = e.target.files[0]
              if (file) {
                setSelectedFile(file)
              }
            }} />

            <button className='flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer' onClick={() => fileRef.current.click()}>
              <Paperclip size={16} />
            </button>
            <button
              onClick={toggleMic}
              className={`flex items-center justify-center w-8 h-8 rounded-lg  transition-all duration-150 cursor-pointer ${listening ?"bg-red-500 text-white":"text-slate-600 hover:bg-white/[0.05]" }`}>
             {listening?<Mic size={16} />:<MicOff size={16}/>} 
            </button>
          </div>
          <button
            disabled={!value.trim() || isLoading}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none cursor-pointer transition-all duration-150 ${value.trim() ? "bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white" : "bg-white/[0.05] text-slate-600 cursor-not-allowed"}`}>
          <Send size={15} />
        </button>
      </div>
    </div>
    </div >
  )
}

export default ChatInput
