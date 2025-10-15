#!/usr/bin/env node

/**
 * Enhanced Miyabi MCP Server
 * Manusに与えられたタスクを自動的に振り分けるMCPサーバー
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { listToolsHandler, callToolHandler } from "./handlers.js";

// サーバーインスタンスの作成
const server = new Server(
  {
    name: "enhanced-miyabi-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ツールリストハンドラー
server.setRequestHandler(ListToolsRequestSchema, async () => {
  const tools = listToolsHandler();
  return { tools };
});

// ツール呼び出しハンドラー
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    const result = callToolHandler(name, args || {});
    return result;
  } catch (error) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: error.message,
          toolName: name
        }, null, 2)
      }],
      isError: true
    };
  }
});

// サーバー起動
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Enhanced Miyabi MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});

