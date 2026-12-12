import React from 'react'
import { Brain, Code2, FileText, Globe, LogOut, Menu, MessageSquare, PanelLeftIcon, PanelRight, PenSquare, Plus, Presentation, Search, Settings, Trash2, User, X, Zap, Circle } from "lucide-react"
import { useState } from 'react'
import { useEffect } from 'react'
import { getConversations } from '../features/getConversations'
import { useDispatch, useSelector } from 'react-redux'
import { addConversation, removeConversation, setConversations, setSelectedConversation, setConvTitle } from '../redux/conversationSlice'
import { clearMessages } from '../redux/messageSlice'
import { deleteConversation } from '../features/deleteConversation'
import { updateConversation } from '../features/updateConversation'

import { createConversation } from '../features/createConversation'
import logOut from '../features/logOut'
import { setUserdata } from '../redux/userSlice'
import MemoryManager from './MemoryManager'
import { auth } from '../../utils/firebase'
function SideBar() {
    const [collapsed, setCollapsed] = useState(false)
    const dispatch = useDispatch()
    const [imageError, setImageError] = useState(false)
    const { conversations, selectedConversation } = useSelector(state => state.conversation)
    const { userData } = useSelector(state => state.user)
    const [mobileOpen,setMobileOpen]=useState(false)
    const [deletingId,setDeletingId]=useState(null)
    const [memoryOpen,setMemoryOpen]=useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    useEffect(() => {
        const getConv = async () => {
            if (sessionStorage.getItem('cortex_guest_id')) {
                dispatch(setConversations([]))
                return
            }
            const data = await getConversations()
            dispatch(setConversations(data))
        }
        getConv()
    }, [userData?._id])

    const handleCreateConversation = async () => {
        const data = await createConversation()
        dispatch(addConversation(data))
    }
    const filteredConversations = conversations.filter(conv => (conv.title || "New Chat").toLowerCase().includes(searchTerm.toLowerCase()))
    const avatarUrl = auth.currentUser?.photoURL || userData?.avatar || userData?.photoURL || userData?.picture
    const modeIcon = (agent) => ({ Chat: MessageSquare, Coding: Code2, PDF: FileText, PPT: Presentation, Vision: Circle, Search: Globe, Auto: Zap }[agent] || MessageSquare)
    const modeColor = () => "bg-white/[0.10] text-slate-200"

    const handleDeleteConversation = async (event, conversation) => {
        event.stopPropagation()
        if (deletingId || !window.confirm(`Delete "${conversation.title || "New Chat"}"? This also deletes its messages.`)) return

        setDeletingId(conversation._id)
        try {
            await deleteConversation(conversation._id)
            dispatch(removeConversation(conversation._id))
            if (selectedConversation?._id === conversation._id) {
                dispatch(setSelectedConversation(null))
                dispatch(clearMessages())
            }
        } catch (error) {
            window.alert(error.response?.data?.message || "Could not delete this chat. Please try again.")
        } finally {
            setDeletingId(null)
        }
    }

    const handleRenameConversation = async (event, conversation) => {
        event.stopPropagation()
        const title = window.prompt("Rename chat", conversation.title || "New Chat")?.trim()
        if (!title || title === conversation.title) return
        await updateConversation({ id: conversation._id, title })
        dispatch(setConvTitle({ conversationId: conversation._id, title }))
    }



    if (collapsed) {
        return (
            <div className='sidebar-surface sidebar-surface-collapsed fixed left-3 top-3 bottom-3 z-50 hidden lg:flex lg:static lg:my-4 lg:ml-4 lg:h-[calc(100dvh-2rem)] flex-col items-center py-4 gap-1 shrink-0 rounded-2xl transition-all duration-300'>
                <button className='flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer mb-1'
                    onClick={() => setCollapsed(false)}
                >
                    <PanelRight />
                </button>

                <button
                    className='flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer '
                    onClick={()=>dispatch(setSelectedConversation(null))}
                >
                    <Plus size={17} />
                </button>

                <div className='flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-5'>
                    {conversations.map((conv, i) => {
                        const isActive = selectedConversation?._id == conv?._id
                        return (
                            <div key={conv._id} className={`group relative flex items-center justify-center mb-0.5 rounded-[10px] border transition-colors duration-150
                ${isActive ? "bg-indigo-500/10 border-indigo-500/[0.18]"
                                        : "bg-transparent border-transparent"}`}>
                                <button aria-label={`Open ${conv.title || "New Chat"}`} onClick={() => dispatch(setSelectedConversation(conv))} className="flex items-center justify-center w-full py-2.5 rounded-[10px]">
                                <div className={`flex items-center justify-center shrink-0 w-[20px] h-[20px] rounded-lg transition-colors duration-150
                ${isActive ? "bg-indigo-500/15 text-indigo-400" : "bg-white/[0.05] text-slate-500"}`}>
                                    {React.createElement(modeIcon(conv.agent), { size: 13 })}
                                </div>
                                </button>
                                <button aria-label={`Delete ${conv.title || "New Chat"}`} title="Delete chat" disabled={deletingId === conv._id} onClick={(event) => handleDeleteConversation(event, conv)} className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-md bg-[#20232c] text-slate-500 opacity-100 hover:text-red-400 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 disabled:opacity-40">
                                    <Trash2 size={11} />
                                </button>
                            </div>
                        )
                    })}

                </div>

<div className='"relative shrink-0'>
                                {
                                    (avatarUrl && !imageError)
                                        ?
                                        <img
                                            className='w-9 h-9 rounded-[10px] object-cover border-2 border-indigo-500/25'
                                            src={avatarUrl}
                                            alt={"image"}
                                            onError={() => setImageError(true)} />
                                        :
                                        <div className='w-9 h-9 rounded-[10px] bg-white/[0.06] flex items-center justify-center'>
                                            <User size={15} className="text-slate-400" />
                                        </div>

                                }

                            </div>
                

            </div>
        )
    }


    return (
        <>
         
       <button className='lg:hidden fixed top-3.5 left-4 z-50 flex items-center justify-center w-8 h-8 rounded-lg bg-[#0d0f14] border border-white/[0.06] text-slate-400 hover:text-slate-200 transition-colors duration-150 cursor-pointer' onClick={()=>setMobileOpen(true)}>
            <Menu size={14}/>
         </button>

         {mobileOpen && <div onClick={()=>setMobileOpen(false)} className='lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm'/>}
  


        <div className={` fixed inset-y-0 left-0 z-50 lg:static
        sidebar-surface sidebar-surface-expanded lg:my-4 lg:ml-4 lg:h-[calc(100dvh-2rem)] lg:rounded-3xl
        transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
`}
      >

            

            <div className='flex flex-col h-full'>
                <div className='flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]'>
                    <div className='hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer'
                        onClick={() => setCollapsed(true)}
                    >
                        <PanelLeftIcon />
                    </div>

                    <button  onClick={() => setMobileOpen(false)}
          className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer"
>
                        <X/>
                    </button>
                    <span className='text-[1.0556rem] font-semibold text-slate-100 tracking-tight flex-1'>
                        CortexAI
                    </span>
                    <span className='text-[0.875rem] font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide'>free</span>
                    <button className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer'
                        onClick={()=>dispatch(setSelectedConversation(null))}>
                        <PenSquare size={14} />
                    </button>
                </div>

                <div className='px-4 pt-4 pb-1'>
                    <button className='group w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-white/[0.08] border border-white/[0.12] rounded-xl py-[10px] cursor-pointer hover:bg-white/[0.14] transition-all duration-200'
                        onClick={()=>dispatch(setSelectedConversation(null))}
                    >
                        <Plus size={15} className='transition-transform duration-300 group-hover:rotate-90' />
                        New Chat
                    </button>
                </div>

                <div className='px-4 pt-3'>
                    <label className='glass-panel flex items-center gap-2 rounded-xl px-3 py-2 text-slate-500 focus-within:border-white/25'>
                        <Search size={14} />
                        <input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder='Search chats' className='min-w-0 flex-1 bg-transparent text-[1rem] text-slate-200 outline-none placeholder:text-slate-400' />
                    </label>
                </div>

                {conversations.length == 0
                    ?
                    <div className='px-5 pt-4 pb-1.5 text-[0.875rem] font-semibold uppercase tracking-widest text-slate-400'>
                        No Recent Conversations
                    </div>
                    :
                    (
                        <div className='px-5 pt-4 pb-1.5 text-[0.875rem] font-semibold uppercase tracking-widest text-slate-400'>
                            Recents
                        </div>
                    )}


                <div className='flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                    {filteredConversations?.map((conv, i) => {
                        const isActive = selectedConversation?._id == conv?._id
                        return (
                            <div key={conv._id} className={`group flex items-center gap-1 mb-0.5 px-1.5 py-1 rounded-[10px] border transition-colors duration-150
                ${isActive ? "bg-indigo-500/10 border-indigo-500/[0.18]"
                                        : "bg-transparent border-transparent"}`}>
                                <button aria-label={`Open ${conv.title || "New Chat"}`} onClick={() => { dispatch(setSelectedConversation(conv)); setMobileOpen(false) }} className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5 py-1.5 text-left cursor-pointer">
                                    <div className={`flex items-center justify-center shrink-0 w-[28px] h-[28px] rounded-lg transition-colors duration-150 ${isActive ? modeColor(conv) : "bg-white/[0.05] text-slate-500"}`}>
                                    {React.createElement(modeIcon(conv.agent), { size: 13 })}
                                </div>
                                <span className={`text-[1.0556rem] leading-snug font-medium truncate ${isActive ? "text-slate-100" : "text-slate-300"}`}>
                                    {conv?.title || "New Chat"}
                                </span>
                                </button>
                                <div className='flex shrink-0 translate-x-2 items-center gap-0.5 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100'>
                                <button aria-label={`Rename ${conv.title || "New Chat"}`} title="Rename chat" onClick={(event) => handleRenameConversation(event, conv)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/[0.06] hover:text-slate-200">
                                    <PenSquare size={13} />
                                </button>
                                <button aria-label={`Delete ${conv.title || "New Chat"}`} title="Delete chat" disabled={deletingId === conv._id} onClick={(event) => handleDeleteConversation(event, conv)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/[0.06] hover:text-red-400 disabled:opacity-40">
                                    <Trash2 size={14} />
                                </button>
                                </div>
                            </div>
                        )
                    })}

                </div>

                <div className='mx-2.5 h-px bg-white/[0.06]' />
                <div className='px-3.5 py-3.5'>
                    {userData ? (
                        <div className='flex items-center gap-2.5 cursor-pointer rounded-xl px-3 py-2.5 hover:bg-white/[0.05] transition-colors duration-150'>
                            <div className='sidebar-avatar-ring relative shrink-0'>
                                {
                                    (avatarUrl && !imageError)
                                        ?
                                        <img
                                            className='w-9 h-9 rounded-[10px] object-cover border-2 border-[#0a0a12]'
                                            src={avatarUrl}
                                            alt={"image"}
                                            onError={() => setImageError(true)} />
                                        :
                                        <div className='w-9 h-9 rounded-[10px] bg-white/[0.06] flex items-center justify-center'>
                                            <User size={15} className="text-slate-400" />
                                        </div>

                                }

                            </div>
                            <div className='flex-1 min-w-0'>
                                <p className='text-[0.8889rem] font-semibold text-slate-100 truncate'>{userData?.name || "user"}</p>
                                <p className='text-[0.875rem] text-slate-400 mt-px'>Free plan</p>
                            </div>
                            <div className='flex gap-1'>
                                <button title="Settings" aria-label="Settings" className='flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/[0.08] hover:text-slate-300 transition-all duration-150'>
                                    <Settings size={16} />
                                </button>
                                <button title="Saved memories" aria-label="Saved memories" className='flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/[0.08] hover:text-indigo-400 transition-all duration-150'
                                    onClick={() => setMemoryOpen(true)}
                                >
                                    <Brain size={16} />
                                </button>
                                <button className='flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/[0.08] hover:text-slate-400 transition-all duration-150'
                                    onClick={() => {
                                        logOut();
                                        dispatch(setUserdata(null))
                                    }}
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        </div>)
                        :
                        <button onClick={() => { sessionStorage.removeItem('cortex_guest_id'); window.location.reload() }} className='w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] rounded-xl py-[11px] cursor-pointer hover:bg-white/[0.08] transition-colors duration-150'>
                            Login
                        </button>}
                </div>
            </div>

        </div>

        {memoryOpen && <MemoryManager onClose={() => setMemoryOpen(false)} />}

        </>
    )




}

export default SideBar
