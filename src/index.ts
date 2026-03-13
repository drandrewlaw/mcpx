import { homedir } from "os";
import { join } from "path";
import { Command } from "commander";
import chalk from "chalk";
import { createClient, parseConnectionArgs, ConnectOptions } from "./client.js";
import { loadConfigFile } from "./utils/transport.js";
import { listCommand } from "./commands/list.js";
import { callCommand } from "./commands/call.js";
import { testCommand } from "./commands/test.js";
import { benchCommand } from "./commands/bench.js";
import { exploreCommand } from "./commands/explore.js";

const DEFAULT_CONFIG_PATH = join(homedir(), ".claude", "claude_desktop_config.json");

const program = new Command();

program
  .name("mcpx")
  .description("The MCP Explorer — explore, test, and debug MCP servers from your terminal")
  .version("0.1.0")
  .enablePositionalOptions()
  .option("--config [path]", "Load MCP servers from a Claude Desktop config file")
  .option("--server <name>", "Name of the server to use from the config file");

// Default command: interactive explore
program
  .command("explore", { isDefault: true })
  .description("Interactive TUI explorer for MCP servers")
  .passThroughOptions()
  .option("--sse <url>", "Connect via SSE transport")
  .option("--http <url>", "Connect via Streamable HTTP transport")
  .argument("[command...]", "Server command and args (e.g., npx some-mcp-server)")
  .action(async (args: string[], opts: { sse?: string; http?: string }) => {
    const connOpts = await resolveConnectOpts(args, opts);
    const client = await connectWithSpinner(connOpts);
    await exploreCommand(client);
    await client.close();
    process.exit(0);
  });

// List tools/resources/prompts
program
  .command("list")
  .description("List server capabilities (tools, resources, prompts)")
  .passThroughOptions()
  .argument("<type>", 'What to list: "tools", "resources", "prompts", or "all"')
  .argument("[command...]", "Server command and args")
  .option("--sse <url>", "Connect via SSE transport")
  .option("--http <url>", "Connect via Streamable HTTP transport")
  .option("--json", "Output as JSON")
  .action(async (type: string, args: string[], opts: { sse?: string; http?: string; json?: boolean }) => {
    if (!["tools", "resources", "prompts", "all"].includes(type)) {
      console.error(chalk.red(`Invalid type "${type}". Use: tools, resources, prompts, all`));
      process.exit(1);
    }
    const connOpts = await resolveConnectOpts(args, opts);
    const client = await connectWithSpinner(connOpts);
    await listCommand(client, type as any, { json: opts.json });
    await client.close();
    process.exit(0);
  });

// Call a tool
program
  .command("call")
  .description("Call a tool on the MCP server")
  .passThroughOptions()
  .argument("<tool>", "Tool name to call")
  .argument("[args]", "JSON arguments", "{}")
  .argument("[command...]", "Server command and args")
  .option("--sse <url>", "Connect via SSE transport")
  .option("--http <url>", "Connect via Streamable HTTP transport")
  .option("--json", "Output as JSON")
  .action(async (tool: string, argsJson: string, cmd: string[], opts: { sse?: string; http?: string; json?: boolean }) => {
    const connOpts = await resolveConnectOpts(cmd, opts);
    const client = await connectWithSpinner(connOpts);
    await callCommand(client, tool, argsJson, { json: opts.json });
    await client.close();
    process.exit(0);
  });

// Test server health
program
  .command("test")
  .description("Run health checks against an MCP server")
  .passThroughOptions()
  .argument("[command...]", "Server command and args")
  .option("--sse <url>", "Connect via SSE transport")
  .option("--http <url>", "Connect via Streamable HTTP transport")
  .action(async (args: string[], opts: { sse?: string; http?: string }) => {
    const connOpts = await resolveConnectOpts(args, opts);
    const client = await connectWithSpinner(connOpts);
    await testCommand(client);
    await client.close();
    process.exit(0);
  });

// Benchmark server
program
  .command("bench")
  .description("Benchmark MCP server latency and throughput")
  .passThroughOptions()
  .argument("[command...]", "Server command and args")
  .option("--sse <url>", "Connect via SSE transport")
  .option("--http <url>", "Connect via Streamable HTTP transport")
  .option("-n, --iterations <n>", "Number of iterations", "20")
  .option("--json", "Output as JSON")
  .action(async (args: string[], opts: { sse?: string; http?: string; iterations?: string; json?: boolean }) => {
    const connOpts = await resolveConnectOpts(args, opts);
    const client = await connectWithSpinner(connOpts);
    await benchCommand(client, { iterations: parseInt(opts.iterations || "20"), json: opts.json });
    await client.close();
    process.exit(0);
  });

async function resolveConnectOpts(args: string[], opts: { sse?: string; http?: string }): Promise<ConnectOptions> {
  // Check for --config / --server from the top-level program options
  const globalOpts = program.opts();
  const configFlag = globalOpts.config;
  const serverName: string | undefined = globalOpts.server;

  if (configFlag !== undefined) {
    const configPath = typeof configFlag === "string" ? configFlag : DEFAULT_CONFIG_PATH;
    let servers: Record<string, { command: string; args?: string[]; env?: Record<string, string> }>;
    try {
      servers = await loadConfigFile(configPath);
    } catch (err: any) {
      console.error(chalk.red(`Error reading config file: ${err.message}`));
      process.exit(1);
    }

    if (!serverName) {
      // List available servers and exit
      const names = Object.keys(servers);
      if (names.length === 0) {
        console.log(chalk.yellow("No MCP servers found in config file."));
      } else {
        console.log(chalk.bold("Available MCP servers:\n"));
        for (const name of names) {
          const s = servers[name];
          console.log(`  ${chalk.cyan(name)}  ${chalk.dim(s.command + " " + (s.args || []).join(" "))}`);
        }
        console.log(chalk.dim("\nUse --server <name> to connect to one."));
      }
      process.exit(0);
    }

    const server = servers[serverName];
    if (!server) {
      console.error(chalk.red(`Server "${serverName}" not found in config. Available: ${Object.keys(servers).join(", ")}`));
      process.exit(1);
    }

    return { command: server.command, args: server.args || [] };
  }

  if (opts.sse) return { url: opts.sse, transport: "sse" as const };
  if (opts.http) return { url: opts.http, transport: "http" as const };
  if (args.length === 0) {
    console.error(chalk.red("Error: Provide a server command or use --sse/--http <url>"));
    console.error(chalk.dim("\nExamples:"));
    console.error(chalk.dim("  mcpx ./my-server.js"));
    console.error(chalk.dim("  mcpx npx @modelcontextprotocol/server-filesystem /tmp"));
    console.error(chalk.dim("  mcpx --sse http://localhost:3000/mcp"));
    console.error(chalk.dim("  mcpx --config --server <name> list tools"));
    process.exit(1);
  }
  return parseConnectionArgs(args);
}

async function connectWithSpinner(opts: ConnectOptions) {
  const label = opts.url || `${opts.command} ${(opts.args || []).join(" ")}`;
  process.stderr.write(chalk.dim(`  Connecting to ${label}...`));
  try {
    const client = await createClient(opts);
    process.stderr.write(chalk.green(" connected\n"));
    return client;
  } catch (err: any) {
    process.stderr.write(chalk.red(` failed\n`));
    console.error(chalk.red(`\n  ${err.message}`));
    process.exit(1);
  }
}

program.parse();
