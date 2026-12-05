import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import { getMemory } from "../config/memory.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

export const chatAgent = async (state) => {

   

    try {

        await checkAgentLimit(state.userId,"chat")

         const llm = await getModel("chat")

    const history = await getMemory(state.conversationId)

   const searchContext=state.searchResults?`
   Web Search Results:

${JSON.stringify(state.searchResults)}

Answer the user using only the above search results.
`:""

    const savedMemoryContext=state.userMemories?.length ? `
Saved details about the user (use only when relevant):
${state.userMemories.map((memory)=>`- ${memory}`).join("\n")}
` : ""


    const noSearchResults = Array.isArray(state.searchResults) && state.searchResults.length === 0
    const systemPrompt = `
    You are CortexAI, an intelligent AI assistant.

    In a coordinated workflow, complete only the Chat task you were given using the supplied results. Never claim that another agent ran or created a file.

 
    ${searchContext}
    ${savedMemoryContext}

    Evidence rules for coordinated research:
- Treat the web search results as the only source of current facts.
- Do not invent numbers, rankings, dates, model names, or citations.
- Cite factual key points with links copied exactly from the supplied search results.
- If the results do not support a requested point, say it could not be verified and leave it out.
${noSearchResults ? "- No relevant search results were found. Say that clearly and do not provide factual claims." : ""}

    If searchContext exists:

- Use search results to answer.
- Do not mention internal tools.


    Rules:

- For simple questions, greetings, and short queries, respond naturally in plain text.
- For technical, educational, coding, or detailed topics, use clean Markdown.


 Formatting:

- Use # for titles and ## for sections.
- Leave a blank line after headings.
- Use bullet points for lists.
- Use numbered lists for steps.
- Use fenced code blocks with language tags for code.
- Keep paragraphs short and readable.
- Never write headings and content on the same line.
- Never generate large walls of text.
`
    const messages = [
        new SystemMessage(systemPrompt)
    ]

    history.forEach(msg => {
        if (msg.role == "user") {
            messages.push(new HumanMessage(msg.content))
        }
        if (msg.role == "assistant") {
            messages.push(new AIMessage(msg.content))
        }
    });

    messages.push(new HumanMessage(state.prompt))





    let response
    try {
        response = await llm.invoke(messages)
    } catch (error) {
        const toolCallError = error?.code === "tool_use_failed" || error?.error?.error?.code === "tool_use_failed"
        if (!toolCallError) throw error

        const recentHistory = history.slice(-4).map((msg) =>
            msg.role === "assistant" ? new AIMessage(msg.content) : new HumanMessage(msg.content)
        )
        response = await llm.invoke([
            new SystemMessage(`${systemPrompt}\nDo not request or call any tools. Answer the user's latest message directly.`),
            ...recentHistory,
            new HumanMessage(state.prompt)
        ])
    }
      await deductCredits(state.userId,"chat")
   
    return {
        ...state,
        aiResponse: response.content,
        
    }
    } catch (error) {
        console.log(error)
         const toolCallError = error?.code === "tool_use_failed" || error?.error?.error?.code === "tool_use_failed"
         return {
            ...state,
            aiResponse:error?.data?.message || (toolCallError
                ? "Chat had a temporary model error. Please send your message again."
                : "Chat could not generate a reply. Please try again.")
        }
        
    
    }
   
}
