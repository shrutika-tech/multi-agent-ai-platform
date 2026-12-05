import { TavilySearch } from "@langchain/tavily";

export const searchTool = new TavilySearch({
  maxResults: 8,
  topic: "general",
  searchDepth: "advanced",
  includeRawContent: false,
  includeImages: false
});
