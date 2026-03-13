import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export type TransportType = "stdio" | "sse" | "http";

export interface ConnectOptions {
  command?: string;
  args?: string[];
  url?: string;
  transport?: TransportType;
}

export interface ServerInfo {
  name: string;
  version: string;
  capabilities: {
    tools: boolean;
    resources: boolean;
    prompts: boolean;
  };
}

export async function createClient(opts: ConnectOptions): Promise<Client> {
  const client = new Client({
    name: "mcpx",
    version: "0.1.0",
  });

  let transport;

  if (opts.url) {
    const type = opts.transport || "sse";
    const url = new URL(opts.url);
    if (type === "sse") {
      transport = new SSEClientTransport(url);
    } else {
      transport = new StreamableHTTPClientTransport(url);
    }
  } else if (opts.command) {
    transport = new StdioClientTransport({
      command: opts.command,
      args: opts.args || [],
    });
  } else {
    throw new Error("Must provide either a command or URL to connect");
  }

  await client.connect(transport);
  return client;
}

export async function getServerInfo(client: Client): Promise<ServerInfo> {
  const info = client.getServerVersion();
  const caps = client.getServerCapabilities();
  return {
    name: info?.name || "unknown",
    version: info?.version || "unknown",
    capabilities: {
      tools: !!caps?.tools,
      resources: !!caps?.resources,
      prompts: !!caps?.prompts,
    },
  };
}

export function parseConnectionArgs(args: string[]): ConnectOptions {
  if (args.length === 0) {
    throw new Error("No server command or URL provided");
  }

  // If first arg looks like a URL, treat as SSE/HTTP
  if (args[0].startsWith("http://") || args[0].startsWith("https://")) {
    return { url: args[0] };
  }

  // Otherwise treat as stdio command
  return {
    command: args[0],
    args: args.slice(1),
  };
}
