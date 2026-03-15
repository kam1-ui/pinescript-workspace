import { DocumentationLoader, ConceptDoc } from '../utils/doc-loader.js';

export interface SearchConceptArgs {
  concept_name: string;
}

export async function searchConcept(
  args: SearchConceptArgs,
  docLoader: DocumentationLoader
): Promise<string> {
  const { concept_name } = args;

  const result = docLoader.searchConcept(concept_name);

  if (!result) {
    // Try to find similar concepts
    const allConcepts = docLoader.getAllConcepts();
    const similar = allConcepts
      .filter(c =>
        c.name.toLowerCase().includes(concept_name.toLowerCase()) ||
        c.keywords.some(k => k.toLowerCase().includes(concept_name.toLowerCase()))
      )
      .slice(0, 5);

    if (similar.length > 0) {
      const suggestions = similar
        .map(c => `- ${c.name} (keywords: ${c.keywords.join(', ')})`)
        .join('\n');

      return `Concept "${concept_name}" not found. Did you mean one of these?\n\n${suggestions}`;
    }

    return `Concept "${concept_name}" not found in Pine Script v6 documentation.`;
  }

  return formatConceptDoc(result);
}

function formatConceptDoc(doc: ConceptDoc): string {
  let output = `# Pine Script Concept: ${doc.name}\n\n`;

  if (doc.keywords && doc.keywords.length > 0) {
    output += `**Keywords:** ${doc.keywords.join(', ')}\n\n`;
  }

  output += `---\n\n`;
  output += doc.content;
  output += `\n\n---\n`;
  output += `**Source:** \`${doc.filePath}\`\n`;

  return output;
}

export const searchConceptTool = {
  name: 'search_pinescript_concept',
  description: 'Search for Pine Script v6 concepts and explanations. Use this to understand execution model, timeframes, colors, objects, methods, and common errors.',
  inputSchema: {
    type: 'object',
    properties: {
      concept_name: {
        type: 'string',
        description: 'The concept to search for (e.g., "execution_model", "timeframes", "common_errors", "objects", "methods", "colors_and_display")'
      }
    },
    required: ['concept_name']
  }
};
