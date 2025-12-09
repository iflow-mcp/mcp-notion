#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema
} from '@modelcontextprotocol/sdk/types.js';

// Simple MCP server for Notion with stdio transport
const server = new Server(
  {
    name: 'mcp-notion',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// Tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'search_notes',
        description: 'Search notes by a query in Notion',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Query to search for in Notion',
            },
          },
          required: ['query'],
        },
      },
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'search_notes':
      const query = args?.query || '';
      return {
        content: [{
          type: 'text',
          text: `Searching Notion for: "${query}"\n\nNote: This is a demo response. To use the full functionality, you need to:\n1. Set up Notion API credentials\n2. Configure ROOT_PAGE environment variable\n3. Provide proper Notion workspace access`
        }]
      };

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'notion://workspace',
        name: 'Notion Workspace',
        description: 'Access to Notion workspace pages and databases'
      }
    ]
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  
  if (uri === 'notion://workspace') {
    return {
      contents: [{
        uri,
        mimeType: 'text/plain',
        text: 'Notion workspace content would appear here with proper configuration.'
      }]
    };
  }
  
  throw new Error(`Unknown resource: ${uri}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Notion server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});