# Integrating Figma Design Agent with Claude Code

This guide shows you how to use the Figma Design Agent MCP server with Claude Code.

## Prerequisites

1. Claude Code CLI installed
2. Figma Design Agent built and ready (see main README.md)

## Setup Steps

### 1. Locate Your Claude Code Config

The configuration file is typically at:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

### 2. Add MCP Server Configuration

Edit your `claude_desktop_config.json` and add the Figma Design Agent:

```json
{
  "mcpServers": {
    "figma-design-agent": {
      "command": "node",
      "args": [
        "/Users/mootantan/projects/figma-design-agent/dist/mcp-server.js"
      ]
    }
  }
}
```

**Important**: Update the path to match your actual installation location.

### 3. Restart Claude Code

After updating the config, restart Claude Code for the changes to take effect.

### 4. Verify Integration

In a Claude Code session, try:

```
Can you list the available MCP tools?
```

You should see `matchComponent` and `resolveToken` from the Figma Design Agent.

## Usage Examples

### Example 1: Match a Figma Component

```
I have a Figma node named "M3/Navigation/Avatar/Monogram".
Can you use the matchComponent tool to find its code template?
```

Claude will call the MCP tool and return:
- Matched component: Avatar
- Variant: Monogram
- Templates for React, Vue, Android, Flutter, Web
- Design tokens used
- Accessibility requirements

### Example 2: Resolve a Design Token

```
What's the code value for the token "M3/sys/light/primary-container"?
```

Claude will use the `resolveToken` tool to find the Tailwind class or CSS value.

### Example 3: Generate Component Code

```
Generate a React Avatar component using Material-UI based on the
Figma node "M3/Avatar/Monogram" with the user's initials "JD"
```

Claude will:
1. Use `matchComponent` to get the template
2. Use `resolveToken` to resolve any design tokens
3. Generate the final code with proper imports and props

## Advanced Usage

### Batch Processing

```
I have a list of Figma component names. Can you match each one
and generate a summary table of their platform support?

Components:
- M3/Navigation/Avatar
- M3/Navigation/NavigationRail
- M3/Components/Button
```

### Design Token Resolution

```
Analyze this Figma component and resolve all its design tokens
to Tailwind classes for use in a Next.js project.

Component: M3/Avatar
```

### Cross-Platform Code Generation

```
Generate implementations of the Avatar component for:
1. React with Material-UI
2. Vue with Vuetify
3. Flutter

Use the Monogram variant.
```

## Troubleshooting

### "Tool not found" Error

**Problem**: Claude Code doesn't see the MCP tools.

**Solutions**:
1. Verify the path in `claude_desktop_config.json` is correct
2. Ensure the MCP server is built: `npm run build:server`
3. Restart Claude Code completely
4. Check the Claude Code logs for startup errors

### "Knowledge base not loaded" Error

**Problem**: The MCP server can't find the KB files.

**Solutions**:
1. Build the knowledge base: `npm run build:kb`
2. Verify `kb/components.agent.json` exists
3. Verify `kb/tokens.agent.json` exists
4. Check file permissions

### "No matching component" Error

**Problem**: Component name doesn't match any known components.

**Solutions**:
1. Check available components: `jq '.knownComponents' kb/components.agent.json`
2. Ensure the Figma node name includes a known component name
3. Add the component to golden records if it's new

### MCP Server Won't Start

**Problem**: Server crashes on startup.

**Solutions**:
1. Check Node.js version (requires v18+)
2. Reinstall dependencies: `npm install`
3. Rebuild: `npm run build:server`
4. Test directly: `npm run dev:mcp`

## Development Mode

For debugging, you can run the MCP server in development mode:

```bash
npm run dev:mcp
```

This uses `tsx` for TypeScript support and auto-reloading.

## Logs and Debugging

The MCP server writes diagnostic logs to stderr:
- Component matches
- Token resolutions
- Errors and warnings

To view logs, check Claude Code's console output.

## Performance Tips

1. **Keep KB Small**: Only include components you actively use
2. **Optimize Golden Records**: Remove unnecessary fields
3. **Cache Results**: Claude Code caches tool responses within a conversation

## Security Considerations

- The MCP server runs locally on your machine
- No data is sent to external services
- Golden records may contain proprietary design information
- Keep your `claude_desktop_config.json` secure

## Next Steps

- Add more components to your golden records
- Customize templates for your tech stack
- Create design token mappings for your design system
- Automate golden record creation from Figma API

## Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Claude Code Docs](https://docs.claude.com/claude-code)
- Main README: `README.md`
- Golden Records Guide: `golden-records/README_GOLDEN_RECORD.md`

---

Need help? Check the main README or create an issue in the project repository.
