import { DocumentationLoader } from '../utils/doc-loader.js';

export interface ListFunctionsArgs {
  namespace?: string;
  limit?: number;
}

export async function listFunctions(
  args: ListFunctionsArgs,
  docLoader: DocumentationLoader
): Promise<string> {
  const { namespace, limit = 50 } = args;

  const allFunctions = docLoader.getAllFunctions();

  let filtered = allFunctions;
  if (namespace) {
    filtered = allFunctions.filter(f => f.namespace.toLowerCase() === namespace.toLowerCase());
  }

  // Sort by namespace then name
  filtered.sort((a, b) => {
    if (a.namespace !== b.namespace) {
      return a.namespace.localeCompare(b.namespace);
    }
    return a.name.localeCompare(b.name);
  });

  // Limit results
  const limited = filtered.slice(0, limit);

  let output = `# Pine Script v6 Functions\n\n`;

  if (namespace) {
    output += `**Namespace:** ${namespace}\n\n`;
  }

  output += `**Total Functions:** ${filtered.length}`;
  if (limited.length < filtered.length) {
    output += ` (showing first ${limited.length})`;
  }
  output += `\n\n`;

  // Group by namespace
  const grouped = new Map<string, typeof limited>();
  for (const func of limited) {
    if (!grouped.has(func.namespace)) {
      grouped.set(func.namespace, []);
    }
    grouped.get(func.namespace)!.push(func);
  }

  for (const [ns, funcs] of grouped.entries()) {
    output += `## ${ns}\n\n`;
    funcs.forEach(f => {
      output += `- **${f.name}()** - ${f.description.substring(0, 100)}${f.description.length > 100 ? '...' : ''}\n`;
    });
    output += '\n';
  }

  return output;
}

export const listFunctionsTool = {
  name: 'list_pinescript_functions',
  description: 'List all available Pine Script v6 functions, optionally filtered by namespace. Useful for discovering available functions.',
  inputSchema: {
    type: 'object',
    properties: {
      namespace: {
        type: 'string',
        description: 'Optional namespace to filter by (e.g., "ta", "strategy", "request", "array", "matrix", "str", "math")'
      },
      limit: {
        type: 'number',
        description: 'Maximum number of functions to return (default: 50)',
        default: 50
      }
    }
  }
};
