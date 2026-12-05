import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
      messages:[],
      artifacts:[],
      isLoading:false,
      promptDraft:""
      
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
       }
      

    }
   
})

export const {setMessages,clearMessages,addMessage,setArtifacts,setIsLoading,setPromptDraft,clearPromptDraft}=messageSlice.actions 
export default messageSlice.reducer

