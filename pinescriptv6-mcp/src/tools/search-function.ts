import { DocumentationLoader, FunctionDoc } from '../utils/doc-loader.js';

export interface SearchFunctionArgs {
  function_name: string;
  namespace?: string;
}

export async function searchFunction(
  args: SearchFunctionArgs,
  docLoader: DocumentationLoader
): Promise<string> {
  const { function_name, namespace } = args;

  let searchQuery = function_name.toLowerCase();
  if (namespace) {
    searchQuery = `${namespace}.${function_name}`.toLowerCase();
  }

  const result = docLoader.searchFunction(searchQuery);

  if (!result) {
    // Fuzzy search - try to find similar functions
    const allFunctions = docLoader.getAllFunctions();
    const similar = allFunctions
      .filter(f =>
        f.name.toLowerCase().includes(function_name.toLowerCase()) ||
        function_name.toLowerCase().includes(f.name.toLowerCase())
      )
      .slice(0, 5);

    if (similar.length > 0) {
      const suggestions = similar
        .map(f => `- ${f.namespace}.${f.name}()`)
        .join('\n');

      return `Function "${function_name}" not found. Did you mean one of these?\n\n${suggestions}`;
    }

    return `Function "${function_name}" not found in Pine Script v6 documentation.`;
  }

  return formatFunctionDoc(result);
}

function formatFunctionDoc(doc: FunctionDoc): string {
  let output = `# ${doc.namespace}.${doc.name}()\n\n`;

  if (doc.signature) {
    output += `**Signature:**\n\`\`\`pinescript\n${doc.signature}\n\`\`\`\n\n`;
  }

  if (doc.description) {
    output += `**Description:**\n${doc.description}\n\n`;
  }

  if (doc.parameters && doc.parameters.length > 0) {
    output += `**Parameters:**\n`;
    doc.parameters.forEach(param => {
      output += `- \`${param}\`\n`;
    });
    output += '\n';
  }

  if (doc.returns) {
    output += `**Returns:**\n${doc.returns}\n\n`;
  }

  if (doc.example) {
    output += `**Example:**\n\`\`\`pinescript\n${doc.example}\n\`\`\`\n\n`;
  }

  output += `**Source:** \`${doc.filePath}\`\n`;

  return output;
}

export const searchFunctionTool = {
  name: 'search_pinescript_function',
  description: 'Search for a specific Pine Script v6 function by name. Returns the function signature, description, parameters, return value, and usage examples.',
  inputSchema: {
    type: 'object',
    properties: {
      function_name: {
        type: 'string',
        description: 'The name of the function to search for (e.g., "rsi", "sma", "crossover")'
      },
      namespace: {
        type: 'string',
        description: 'Optional namespace to narrow search (e.g., "ta", "strategy", "request", "array", "matrix")'
      }
    },
    required: ['function_name']
  }
};
