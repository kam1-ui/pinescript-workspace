import { DocumentationLoader } from '../utils/doc-loader.js';

export interface GetExamplesArgs {
  pattern_type: 'indicator' | 'strategy' | 'visual' | 'general';
  topic?: string;
}

export async function getExamples(
  args: GetExamplesArgs,
  docLoader: DocumentationLoader
): Promise<string> {
  const { pattern_type, topic } = args;

  let fileToRead: string | null = null;

  switch (pattern_type) {
    case 'indicator':
      fileToRead = docLoader.getFileContent('reference/functions', 'ta.md');
      break;
    case 'strategy':
      fileToRead = docLoader.getFileContent('reference/functions', 'strategy.md');
      break;
    case 'visual':
      fileToRead = docLoader.getFileContent('reference/functions', 'drawing.md');
      break;
    case 'general':
      fileToRead = docLoader.getFileContent('reference/functions', 'general.md');
      break;
  }

  if (!fileToRead) {
    return `No examples found for pattern type "${pattern_type}".`;
  }

  // Extract code examples from the file
  const examples = extractCodeExamples(fileToRead, topic);

  if (examples.length === 0) {
    return `No code examples found for "${pattern_type}"${topic ? ` related to "${topic}"` : ''}.`;
  }

  let output = `# Pine Script v6 Examples - ${pattern_type}\n\n`;

  if (topic) {
    output += `**Topic:** ${topic}\n\n`;
  }

  examples.slice(0, 5).forEach((example, index) => {
    output += `## Example ${index + 1}\n\n`;
    output += `\`\`\`pinescript\n${example.code}\`\`\`\n\n`;
    if (example.context) {
      output += `**Context:** ${example.context}\n\n`;
    }
  });

  return output;
}

interface CodeExample {
  code: string;
  context?: string;
}

function extractCodeExamples(content: string, topic?: string): CodeExample[] {
  const examples: CodeExample[] = [];
  const codeBlockPattern = /```pinescript\n([\s\S]+?)```/g;
  let match;

  const searchContent = topic
    ? content.toLowerCase()
    : content;

  while ((match = codeBlockPattern.exec(content)) !== null) {
    const code = match[1].trim();

    // If topic is specified, try to find context
    if (topic) {
      const beforeCode = content.substring(Math.max(0, match.index - 500), match.index);
      if (beforeCode.toLowerCase().includes(topic.toLowerCase())) {
        // Extract header or description before code block
        const contextMatch = beforeCode.match(/#{2,3}\s+([^\n]+)/);
        examples.push({
          code,
          context: contextMatch ? contextMatch[1].trim() : undefined
        });
      }
    } else {
      examples.push({ code });
    }
  }

  return examples;
}

export const getExamplesTool = {
  name: 'get_pinescript_examples',
  description: 'Get Pine Script v6 code examples by pattern type. Returns working code examples for indicators, strategies, visual elements, or general patterns.',
  inputSchema: {
    type: 'object',
    properties: {
      pattern_type: {
        type: 'string',
        enum: ['indicator', 'strategy', 'visual', 'general'],
        description: 'The type of code pattern to get examples for'
      },
      topic: {
        type: 'string',
        description: 'Optional specific topic to filter examples (e.g., "rsi", "crossover", "label", "table")'
      }
    },
    required: ['pattern_type']
  }
};
