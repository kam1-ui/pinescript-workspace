import fs from 'fs/promises';
import path from 'path';

export interface DocFile {
  path: string;
  category: string;
  content: string;
}

export interface FunctionDoc {
  name: string;
  namespace: string;
  signature: string;
  description: string;
  parameters: string[];
  returns: string;
  example: string;
  filePath: string;
}

export interface ConceptDoc {
  name: string;
  content: string;
  keywords: string[];
  filePath: string;
}

export class DocumentationLoader {
  private docsPath: string;
  private cache: Map<string, string> = new Map();
  private functionIndex: Map<string, FunctionDoc> = new Map();
  private conceptIndex: Map<string, ConceptDoc> = new Map();

  constructor(docsPath: string) {
    this.docsPath = docsPath;
  }

  async initialize(): Promise<void> {
    console.error('[PineScript MCP] Loading documentation...');
    await this.loadAllDocs();
    await this.buildIndices();
    console.error(`[PineScript MCP] Loaded ${this.functionIndex.size} functions and ${this.conceptIndex.size} concepts`);
  }

  private async loadAllDocs(): Promise<void> {
    const categories = [
      'reference/functions',
      'reference',
      'concepts',
      'visuals',
      'writing_scripts'
    ];

    for (const category of categories) {
      const categoryPath = path.join(this.docsPath, category);
      try {
        await this.loadDirectory(categoryPath, category);
      } catch (error) {
        console.error(`[PineScript MCP] Warning: Could not load ${category}:`, error);
      }
    }
  }

  private async loadDirectory(dirPath: string, category: string): Promise<void> {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          await this.loadDirectory(fullPath, `${category}/${entry.name}`);
        } else if (entry.isFile() && entry.name.endsWith('.md')) {
          const content = await fs.readFile(fullPath, 'utf-8');
          this.cache.set(fullPath, content);
        }
      }
    } catch (error) {
      console.error(`[PineScript MCP] Error loading directory ${dirPath}:`, error);
    }
  }

  private async buildIndices(): Promise<void> {
    // Build function index from reference/functions/*.md
    for (const [filePath, content] of this.cache.entries()) {
      const normalizedPath = filePath.replace(/\\/g, '/');
      if (normalizedPath.includes('reference/functions')) {
        this.indexFunctions(filePath, content);
      } else if (normalizedPath.includes('concepts')) {
        this.indexConcepts(filePath, content);
      }
    }
  }

  private indexFunctions(filePath: string, content: string): void {
    const namespace = path.basename(filePath, '.md'); // ta.md -> ta

    // Simple regex to find function signatures
    // Pattern: ## function_name() or ### ta.function_name()
    const functionPattern = /^#{2,3}\s+(?:(\w+)\.)?(\w+)\s*\([^)]*\)/gm;
    let match;

    while ((match = functionPattern.exec(content)) !== null) {
      const fullMatch = match[0];
      const ns = match[1] || namespace;
      const funcName = match[2];
      const startIndex = match.index;

      // Extract section content (until next ## or ###)
      const nextHeaderIndex = content.indexOf('\n##', startIndex + 1);
      const sectionEnd = nextHeaderIndex === -1 ? content.length : nextHeaderIndex;
      const sectionContent = content.substring(startIndex, sectionEnd);

      // Extract signature, description, example
      const signature = this.extractSignature(sectionContent);
      const description = this.extractDescription(sectionContent);
      const example = this.extractExample(sectionContent);
      const parameters = this.extractParameters(sectionContent);
      const returns = this.extractReturns(sectionContent);

      const fullName = ns === namespace ? `${ns}.${funcName}` : funcName;

      this.functionIndex.set(fullName.toLowerCase(), {
        name: funcName,
        namespace: ns,
        signature,
        description,
        parameters,
        returns,
        example,
        filePath
      });

      // Also index without namespace for easier search
      this.functionIndex.set(funcName.toLowerCase(), {
        name: funcName,
        namespace: ns,
        signature,
        description,
        parameters,
        returns,
        example,
        filePath
      });
    }
  }

  private indexConcepts(filePath: string, content: string): void {
    const fileName = path.basename(filePath, '.md');
    const keywords = this.extractKeywords(content);

    this.conceptIndex.set(fileName.toLowerCase(), {
      name: fileName,
      content,
      keywords,
      filePath
    });

    // Index by keywords too
    keywords.forEach(keyword => {
      if (!this.conceptIndex.has(keyword.toLowerCase())) {
        this.conceptIndex.set(keyword.toLowerCase(), {
          name: fileName,
          content,
          keywords,
          filePath
        });
      }
    });
  }

  private extractSignature(content: string): string {
    const sigMatch = content.match(/```(?:pinescript)?\n([^\n]+)\n```/);
    return sigMatch ? sigMatch[1].trim() : '';
  }

  private extractDescription(content: string): string {
    // Get first paragraph after header
    const lines = content.split('\n');
    let desc = [];
    let inDesc = false;

    for (const line of lines) {
      if (line.startsWith('#')) {
        inDesc = true;
        continue;
      }
      if (inDesc && line.trim() && !line.startsWith('```')) {
        if (line.startsWith('**') || line.startsWith('##')) break;
        desc.push(line.trim());
        if (desc.length > 3) break; // Limit to first few lines
      }
    }

    return desc.join(' ');
  }

  private extractExample(content: string): string {
    const exampleMatch = content.match(/```pinescript\n([\s\S]+?)```/);
    return exampleMatch ? exampleMatch[1].trim() : '';
  }

  private extractParameters(content: string): string[] {
    const params: string[] = [];
    const paramPattern = /[-*]\s+`([^`]+)`/g;
    let match;

    while ((match = paramPattern.exec(content)) !== null) {
      params.push(match[1]);
    }

    return params;
  }

  private extractReturns(content: string): string {
    const returnMatch = content.match(/\*\*Returns?:?\*\*\s*([^\n]+)/i);
    return returnMatch ? returnMatch[1].trim() : '';
  }

  private extractKeywords(content: string): string[] {
    const keywordMatch = content.match(/\*\*Keywords?:?\*\*\s*([^\n]+)/i);
    if (!keywordMatch) return [];

    return keywordMatch[1]
      .split(',')
      .map(k => k.trim().replace(/[`'"]/g, ''))
      .filter(k => k.length > 0);
  }

  searchFunction(query: string): FunctionDoc | null {
    const normalizedQuery = query.toLowerCase().trim();

    // Direct match
    if (this.functionIndex.has(normalizedQuery)) {
      return this.functionIndex.get(normalizedQuery)!;
    }

    // Try with namespace
    for (const [key, doc] of this.functionIndex.entries()) {
      if (key.includes(normalizedQuery) || doc.name.toLowerCase() === normalizedQuery) {
        return doc;
      }
    }

    return null;
  }

  searchConcept(query: string): ConceptDoc | null {
    const normalizedQuery = query.toLowerCase().trim();

    if (this.conceptIndex.has(normalizedQuery)) {
      return this.conceptIndex.get(normalizedQuery)!;
    }

    return null;
  }

  getFileContent(category: string, fileName: string): string | null {
    const filePath = path.join(this.docsPath, category, fileName);
    return this.cache.get(filePath) || null;
  }

  searchInContent(keyword: string): Array<{ filePath: string; snippet: string }> {
    const results: Array<{ filePath: string; snippet: string }> = [];
    const searchTerm = keyword.toLowerCase();

    for (const [filePath, content] of this.cache.entries()) {
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(searchTerm)) {
          const snippet = lines.slice(Math.max(0, i - 2), i + 3).join('\n');
          results.push({ filePath: path.relative(this.docsPath, filePath), snippet });
          if (results.length >= 5) return results; // Limit results
        }
      }
    }

    return results;
  }

  getAllFunctions(): FunctionDoc[] {
    const unique = new Map<string, FunctionDoc>();

    for (const [key, doc] of this.functionIndex.entries()) {
      const fullName = `${doc.namespace}.${doc.name}`;
      if (!unique.has(fullName)) {
        unique.set(fullName, doc);
      }
    }

    return Array.from(unique.values());
  }

  getAllConcepts(): ConceptDoc[] {
    const unique = new Map<string, ConceptDoc>();

    for (const doc of this.conceptIndex.values()) {
      if (!unique.has(doc.name)) {
        unique.set(doc.name, doc);
      }
    }

    return Array.from(unique.values());
  }
}
