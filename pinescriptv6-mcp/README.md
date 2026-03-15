# Pine Script v6 MCP Server

A Model Context Protocol (MCP) server that provides programmatic access to Pine Script v6 documentation for TradingView.

## 🎯 Features

This MCP server exposes 5 powerful tools for working with Pine Script v6 documentation:

1. **`search_pinescript_function`** - Search for specific functions with signatures and examples
2. **`search_pinescript_concept`** - Search for concepts like execution model, timeframes, etc.
3. **`get_pinescript_examples`** - Get code examples for indicators, strategies, and visuals
4. **`search_pinescript_error`** - Find solutions to error messages
5. **`list_pinescript_functions`** - List all available functions by namespace

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Claude Desktop app

### Step 1: Install Dependencies

```bash
cd pinescriptv6-mcp
npm install
```

### Step 2: Build the Server

```bash
npm run build
```

This will compile TypeScript to JavaScript in the `build/` directory.

### Step 3: Configure Claude Desktop

Add the server to your Claude Desktop configuration file:

**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "pinescript-v6": {
      "command": "node",
      "args": ["C:\\Users\\Ne0R1g\\Desktop\\pinescriptv6-main\\pinescriptv6-mcp\\build\\index.js"],
      "env": {
        "DOCS_PATH": "C:\\Users\\Ne0R1g\\Desktop\\pinescriptv6-main"
      }
    }
  }
}
```

**Important:** Adjust the paths to match your system!

### Step 4: Restart Claude Desktop

Completely quit and restart Claude Desktop for the changes to take effect.

## 🚀 Usage

Once configured, Claude will automatically have access to these tools. You can ask questions like:

### Search for Functions
```
"How do I use ta.rsi?"
"Show me the signature for strategy.entry"
"What does request.security do?"
```

Claude will use `search_pinescript_function` to look it up.

### Learn Concepts
```
"Explain the Pine Script execution model"
"How do timeframes work in Pine Script?"
"What are common errors in Pine Script?"
```

Claude will use `search_pinescript_concept`.

### Get Examples
```
"Show me an RSI indicator example"
"Give me a strategy example"
"How do I create a table in Pine Script?"
```

Claude will use `get_pinescript_examples`.

### Debug Errors
```
"I'm getting 'Cannot call with series string' error"
"What does 'Undeclared identifier' mean?"
```

Claude will use `search_pinescript_error`.

### List Functions
```
"What functions are in the ta namespace?"
"Show me all strategy functions"
```

Claude will use `list_pinescript_functions`.

## 🛠️ Development

### Watch Mode

For development, you can run TypeScript in watch mode:

```bash
npm run watch
```

### Project Structure

```
pinescriptv6-mcp/
├── src/
│   ├── index.ts              # Main MCP server entry point
│   ├── tools/                # Tool implementations
│   │   ├── search-function.ts
│   │   ├── search-concept.ts
│   │   ├── get-examples.ts
│   │   ├── search-error.ts
│   │   └── list-functions.ts
│   └── utils/
│       └── doc-loader.ts     # Documentation indexing and loading
├── build/                    # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

### How It Works

1. **Initialization**: On startup, the server indexes all `.md` files in the documentation repo
2. **Function Index**: Extracts function signatures, descriptions, and examples
3. **Concept Index**: Indexes concepts by name and keywords
4. **Tool Calls**: When Claude needs information, it calls the appropriate MCP tool
5. **Smart Search**: The server searches the indexed documentation and returns relevant content

## 🔧 Troubleshooting

### Server Not Showing Up in Claude

1. Check that the paths in `claude_desktop_config.json` are absolute and correct
2. Verify the server builds without errors: `npm run build`
3. Look at Claude Desktop logs:
   - **Windows:** `%APPDATA%\Claude\logs\`
   - **macOS:** `~/Library/Logs/Claude/`

### Documentation Not Loading

1. Verify `DOCS_PATH` environment variable points to the correct directory
2. Check that all `.md` files exist in the expected structure
3. Look for error messages in Claude Desktop logs

### Tools Not Working

1. Restart Claude Desktop completely
2. Check the MCP server logs (shown in stderr when running)
3. Verify the tool names match exactly

## 🎯 Integration with Skills

This MCP server works great with the Pine Script skills! The skills can now use the MCP tools instead of reading files directly:

**Before (Skills):**
```markdown
Use Read tool to consult `reference/functions/ta.md`
```

**After (MCP):**
```markdown
Use search_pinescript_function tool to find ta.rsi
```

This is faster and uses less context!

## 📚 Available Tools Reference

### 1. search_pinescript_function

**Parameters:**
- `function_name` (required): Function name (e.g., "rsi", "sma")
- `namespace` (optional): Namespace filter (e.g., "ta", "strategy")

**Returns:** Function signature, description, parameters, return value, examples

### 2. search_pinescript_concept

**Parameters:**
- `concept_name` (required): Concept to search (e.g., "execution_model", "timeframes")

**Returns:** Complete concept explanation and documentation

### 3. get_pinescript_examples

**Parameters:**
- `pattern_type` (required): "indicator", "strategy", "visual", or "general"
- `topic` (optional): Filter examples by topic

**Returns:** Code examples matching the pattern type

### 4. search_pinescript_error

**Parameters:**
- `error_message` (required): The error message you're seeing

**Returns:** Error explanation and solution

### 5. list_pinescript_functions

**Parameters:**
- `namespace` (optional): Filter by namespace
- `limit` (optional): Max results (default: 50)

**Returns:** List of available functions

## 📝 License

MIT

## 🤝 Contributing

This MCP server is designed to work with the Pine Script v6 documentation repository. To add features:

1. Add new tools in `src/tools/`
2. Register them in `src/index.ts`
3. Rebuild: `npm run build`
4. Restart Claude Desktop

## 🔗 Related

- [Pine Script v6 Documentation Repo](../README.md)
- [Claude Desktop](https://claude.ai/download)
- [Model Context Protocol](https://modelcontextprotocol.io/)
