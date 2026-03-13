# mcpx demo — The MCP Explorer CLI
# Run: vhs demo.tape

Output demo.gif

Set Shell "bash"
Set FontSize 16
Set Width 1200
Set Height 700
Set Theme "Catppuccin Mocha"
Set Padding 20
Set TypingSpeed 50ms

# Title
Type "# mcpx — The MCP Explorer CLI"
Enter
Sleep 1s

# List tools
Type "mcpx list tools npx -y @modelcontextprotocol/server-filesystem /tmp"
Enter
Sleep 5s

# Call a tool
Type "mcpx call list_allowed_directories '{}' npx -y @modelcontextprotocol/server-filesystem /tmp"
Enter
Sleep 4s

# Health check
Type "mcpx test npx -y @modelcontextprotocol/server-filesystem /tmp"
Enter
Sleep 4s

# Benchmark
Type "mcpx bench -n 5 npx -y @modelcontextprotocol/server-filesystem /tmp"
Enter
Sleep 6s

# JSON output for scripting
Type "mcpx list tools --json npx -y @modelcontextprotocol/server-filesystem /tmp 2>/dev/null | head -20"
Enter
Sleep 4s

Sleep 2s
