# @shiftshape/mcp

An [MCP](https://modelcontextprotocol.io) server that helps AI coding agents build with Shiftshape. It runs locally over stdio and needs nothing else running.

| Tool | What it does |
|---|---|
| `list_components` | Every component by group, and whether it is themed or built in core |
| `get_component` | All props (type, default, description) and copy-ready examples |
| `search_docs` | Search the guides: setup, Next.js notes, theming, layout rules, per-theme notes |
| `get_theme` | Install and setup lines, options, `--ss-*` tokens and known differences from the real system |
| `check_usage` | Finds unknown props, invalid values, missing required props, `className` on components, bad icon names, and raw HTML that has a Shiftshape part |
| `render_preview` | Renders TSX in any theme (light or dark) and returns a PNG |

The docs are also served as resources (`shiftshape://docs/<page>`).

`render_preview` uses an installed Chrome, Chromium or Edge. Set `SHIFTSHAPE_CHROME` to the browser's executable if it is somewhere unusual.

## Set up

Build it once from the repository:

```sh
npm run build -w @shiftshape/mcp
```

Then point your AI tool at `packages/mcp/dist/server.js`. Once the package is published, use `npx -y @shiftshape/mcp` instead.

Kiro (`~/.kiro/settings/mcp.json` or `.kiro/settings/mcp.json`), Cursor (`.cursor/mcp.json`) and Claude Desktop use the same shape:

```json
{
  "mcpServers": {
    "shiftshape": {
      "command": "node",
      "args": ["/absolute/path/to/shiftshape/packages/mcp/dist/server.js"]
    }
  }
}
```

Claude Code:

```sh
claude mcp add shiftshape -- node /absolute/path/to/shiftshape/packages/mcp/dist/server.js
```

## Develop

- `npm run build -w @shiftshape/mcp` rebuilds the data (`scripts/build-data.mjs`) and the server (`scripts/build.mjs`).
  The data comes from the same sources as the catalog docs: `scripts/gen-docs.mjs`, the doc pages, and each theme's CSS.
- `node packages/mcp/scripts/smoke.mjs [outDir]` starts the server as a client would and calls every tool.

`render_preview` bundles the snippet with esbuild against the packages' TypeScript source, so it always shows the current code.
