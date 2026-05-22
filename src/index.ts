#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { repoTools, handleRepoTool } from "./tools/repos.js";
import { issueTools, handleIssueTool } from "./tools/issues.js";
import { fileTools, handleFileTool } from "./tools/files.js";

const server = new Server(
  { name: "github-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const repoToolNames = new Set(repoTools.map((t) => t.name));
const issueToolNames = new Set(issueTools.map((t) => t.name));
const fileToolNames = new Set(fileTools.map((t) => t.name));

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [...repoTools, ...issueTools, ...fileTools],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  try {
    let result: unknown;

    if (repoToolNames.has(name)) {
      result = await handleRepoTool(name, args as Record<string, unknown>);
    } else if (issueToolNames.has(name)) {
      result = await handleIssueTool(name, args as Record<string, unknown>);
    } else if (fileToolNames.has(name)) {
      result = await handleFileTool(name, args as Record<string, unknown>);
    } else {
      throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      content: [{ type: "text", text: `Error: ${message}` }],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("GitHub MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
