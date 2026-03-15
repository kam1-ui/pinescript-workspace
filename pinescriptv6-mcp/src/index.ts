#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { DocumentationLoader } from './utils/doc-loader.js';
import { searchFunction, searchFunctionTool } from './tools/search-function.js';
import { searchConcept, searchConceptTool } from './tools/search-concept.js';
import { getExamples, getExamplesTool } from './tools/get-examples.js';
import { searchError, searchErrorTool } from './tools/search-error.js';
import { listFunctions, listFunctionsTool } from './tools/list-functions.js';
import { extractPineScriptInputs } from './tools/extract-inputs.js';

// Get documentation path from environment variable
const DOCS_PATH = process.env.DOCS_PATH || process.cwd();

// Create documentation loader
const docLoader = new DocumentationLoader(DOCS_PATH);

// Initialize server
const server = new Server(
  {
    name: 'pinescript-v6-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Extract inputs tool definition
const extractInputsTool = {
  name: 'extract_pinescript_inputs',
  description: 'Extracts structured inputs from screenshots and text descriptions for Pine Script indicator creation. Returns JSON with identification, parameters, visuals, and logic groups.',
  inputSchema: {
    type: 'object',
    properties: {
      screenshot: {
        type: 'string',
        description: 'Path to screenshot image file (optional)',
      },
      textDescription: {
        type: 'string',
        description: 'Text description of the indicator to create (required)',
      },
    },
    required: ['textDescription'],
  },
};

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      searchFunctionTool,
      searchConceptTool,
      getExamplesTool,
      searchErrorTool,
      listFunctionsTool,
      extractInputsTool,
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;

    switch (name) {
      case 'search_pinescript_function':
        result = await searchFunction(args as any, docLoader);
        break;

      case 'search_pinescript_concept':
        result = await searchConcept(args as any, docLoader);
        break;

      case 'get_pinescript_examples':
        result = await getExamples(args as any, docLoader);
        break;

      case 'search_pinescript_error':
        result = await searchError(args as any, docLoader);
        break;

      case 'list_pinescript_functions':
        result = await listFunctions(args as any, docLoader);
        break;

      case 'extract_pinescript_inputs':
        result = await extractPineScriptInputs(args as any);
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: result,
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  console.error('[PineScript MCP] Starting server...');
  console.error(`[PineScript MCP] Documentation path: ${DOCS_PATH}`);

  // Initialize documentation loader
  await docLoader.initialize();

  console.error('[PineScript MCP] Server ready!');

  // Create and run transport
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('[PineScript MCP] Fatal error:', error);
  process.exit(1);
});
