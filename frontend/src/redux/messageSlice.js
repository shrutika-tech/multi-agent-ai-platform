import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
      messages:[],
      artifacts:[],
      isLoading:false,
      promptDraft:"",
      selectedAgent:"Auto"
      
    },
    reducers:{
       setMessages:(state,action)=>{
        state.messages=action.payload
       },
       clearMessages:(state)=>{
        state.messages=[]
        state.artifacts=[]
       },
        addMessage:(state,action)=>{
        state.messages.push(action.payload)
       },
       setArtifacts:(state,action)=>{
        state.artifacts=action.payload
       },
       setIsLoading:(state,action)=>{
        state.isLoading=action.payload
       },
       setPromptDraft:(state,action)=>{
        state.promptDraft=action.payload
       },
       clearPromptDraft:(state)=>{
        state.promptDraft=""
       },
       setSelectedAgent:(state,action)=>{
        state.selectedAgent=action.payload
       },
       truncateMessagesFrom:(state,action)=>{
        state.messages=state.messages.slice(0, action.payload)
        state.artifacts=[]
       }
      

    }
   
})

export const {setMessages,clearMessages,addMessage,setArtifacts,setIsLoading,setPromptDraft,clearPromptDraft,setSelectedAgent,truncateMessagesFrom}=messageSlice.actions 
export default messageSlice.reducer

