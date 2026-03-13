import { readFile } from "fs/promises";

interface McpServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

interface ClaudeConfig {
  mcpServers?: Record<string, McpServerConfig>;
}

export async function loadConfigFile(path: string): Promise<Record<string, McpServerConfig>> {
  const content = await readFile(path, "utf-8");
  const config: ClaudeConfig = JSON.parse(content);
  return config.mcpServers || {};
}
