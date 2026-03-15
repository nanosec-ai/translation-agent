#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { handleTranslate } from "./tools/translate.js";

const server = new McpServer({
  name: "translation-agent",
  version: "1.0.0",
}, {
  capabilities: { tools: {} },
});

server.registerTool(
  "translate",
  {
    title: "Translate",
    description: "Translates technical documentation with context-aware terminology",
    inputSchema: {
      text: z.string().describe("The text to translate"),
      source_language: z.string().optional().describe("Optional: ISO code of the source language"),
      target_language: z.string().describe("ISO code of the target language"),
      domain: z.string().optional().describe("Optional: domain or context for the translation"),
    },
  },
  async (input) => {
    try {
      const result = await handleTranslate(input);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: JSON.stringify({ error: message }) }] };
    }
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("translation-agent MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
