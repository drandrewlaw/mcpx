# Launch Plan

## Show HN Post

**Title:** Show HN: mcpx – Explore and debug MCP servers from your terminal

**Text:**
Hi HN,

I built mcpx — a fast, keyboard-driven CLI for exploring, testing, and debugging Model Context Protocol (MCP) servers.

MCP is the open protocol that lets AI assistants connect to external tools and data sources. The ecosystem is growing fast (Claude, Cursor, Windsurf, etc.), but developer tooling is still lacking — the official Inspector is a heavy web UI, and MCP Explorer is a GUI desktop app.

mcpx is for developers who live in the terminal:

- `mcpx ./my-server.js` — launches an interactive TUI to browse tools and execute them
- `mcpx list tools ./server.js` — scriptable JSON output, pipes to jq
- `mcpx call myTool '{"arg": "val"}' ./server.js` — execute any tool directly
- `mcpx test ./server.js` — health check with CI-friendly exit codes
- `mcpx bench ./server.js` — latency benchmarks (min/max/avg/p95)

Works with stdio, SSE, and Streamable HTTP transports. Zero config — `npx mcpx` and go.

Built with TypeScript, the official MCP SDK, Commander, and Ink (React for CLI). The whole thing is ~700 lines.

GitHub: https://github.com/drandrewlaw/mcpx
npm: `npx mcpx`

Would love feedback from anyone building or testing MCP servers.

---

## Tweet/Post

Shipped mcpx — a CLI tool for exploring and debugging MCP servers.

No GUI needed. Just your terminal.

→ Interactive TUI with vim keys
→ `mcpx list tools` / `mcpx call` for scripting
→ Health checks for CI
→ Latency benchmarks
→ stdio / SSE / HTTP transport

`npx mcpx ./your-server.js`

https://github.com/drandrewlaw/mcpx
