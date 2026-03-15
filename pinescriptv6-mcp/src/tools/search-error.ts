import { DocumentationLoader } from '../utils/doc-loader.js';

export interface SearchErrorArgs {
  error_message: string;
}

export async function searchError(
  args: SearchErrorArgs,
  docLoader: DocumentationLoader
): Promise<string> {
  const { error_message } = args;

  // Get common errors documentation
  const errorDoc = docLoader.getFileContent('concepts', 'common_errors.md');

  if (!errorDoc) {
    return 'Common errors documentation not found.';
  }

  // Search for the error in the documentation
  const errorLower = error_message.toLowerCase();
  const lines = errorDoc.split('\n');

  let relevantSection = '';
  let inRelevantSection = false;
  let sectionLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check if this line contains the error
    if (line.toLowerCase().includes(errorLower) ||
        (errorLower.includes('cannot') && line.toLowerCase().includes('cannot')) ||
        (errorLower.includes('undeclared') && line.toLowerCase().includes('undeclared')) ||
        (errorLower.includes('series') && line.toLowerCase().includes('series'))) {

      // Found relevant section, get header
      for (let j = i; j >= 0; j--) {
        if (lines[j].startsWith('##')) {
          inRelevantSection = true;
          sectionLines = [lines[j]];
          break;
        }
      }

      // Collect section content
      if (inRelevantSection) {
        for (let j = i; j < lines.length; j++) {
          if (j > i && lines[j].startsWith('##')) {
            break; // Next section
          }
          sectionLines.push(lines[j]);
        }
        break;
      }
    }
  }

  if (sectionLines.length > 0) {
    relevantSection = sectionLines.join('\n');
  }

  if (relevantSection) {
    return `# Pine Script Error Help\n\n**Your Error:**\n\`\`\`\n${error_message}\n\`\`\`\n\n**Solution:**\n\n${relevantSection}`;
  }

  // If no exact match, return general debugging info
  return `# Pine Script Error Help\n\n**Your Error:**\n\`\`\`\n${error_message}\n\`\`\`\n\n**General Guidance:**\n\nThis specific error wasn't found in the common errors documentation. Here are some general debugging tips:\n\n1. **Type Errors**: Check if you're using series values where simple/const values are required\n2. **Undeclared Variables**: Ensure variables are declared before use\n3. **Scope Issues**: Variables must be declared in the correct scope\n4. **Function Signatures**: Verify you're passing the correct argument types\n\nFor more help, consult:\n- \`concepts/common_errors.md\` - Common error patterns\n- \`writing_scripts/debugging.md\` - Debugging techniques\n- \`concepts/execution_model.md\` - Variable scope and execution\n\nYou can also search for specific functions or concepts using the other MCP tools.`;
}

export const searchErrorTool = {
  name: 'search_pinescript_error',
  description: 'Search for solutions to Pine Script v6 error messages. Provide an error message and get explanations and solutions.',
  inputSchema: {
    type: 'object',
    properties: {
      error_message: {
        type: 'string',
        description: 'The error message you are encountering (e.g., "Cannot call \'plot\' with argument", "Undeclared identifier", "series string")'
      }
    },
    required: ['error_message']
  }
};
