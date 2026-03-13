import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import chalk from "chalk";
import { formatToolName, formatDim, formatHeader, printTable } from "../utils/format.js";

type ListType = "tools" | "resources" | "prompts" | "all";

export async function listCommand(
  client: Client,
  type: ListType,
  opts: { json?: boolean }
) {
  const results: Record<string, unknown[]> = {};

  const caps = client.getServerCapabilities();

  if ((type === "tools" || type === "all") && caps?.tools) {
    const { tools } = await client.listTools();
    results.tools = tools;

    if (!opts.json) {
      console.log(formatHeader("\n  Tools"));
      console.log(chalk.dim("  " + "─".repeat(50)));
      if (tools.length === 0) {
        console.log(formatDim("  (none)"));
      }
      for (const tool of tools) {
        const params = tool.inputSchema?.properties
          ? Object.keys(tool.inputSchema.properties as Record<string, unknown>).join(", ")
          : "";
        console.log(`  ${formatToolName(tool.name)}  ${formatDim(tool.description || "")}`);
        if (params) {
          console.log(`    ${formatDim(`params: ${params}`)}`);
        }
      }
    }
  }

  if ((type === "resources" || type === "all") && caps?.resources) {
    const { resources } = await client.listResources();
    results.resources = resources;

    if (!opts.json) {
      console.log(formatHeader("\n  Resources"));
      console.log(chalk.dim("  " + "─".repeat(50)));
      if (resources.length === 0) {
        console.log(formatDim("  (none)"));
      }
      for (const r of resources) {
        console.log(`  ${chalk.bold.yellow(r.name)}  ${formatDim(r.description || "")}`);
        console.log(`    ${formatDim(r.uri)}`);
      }
    }
  }

  if ((type === "prompts" || type === "all") && caps?.prompts) {
    const { prompts } = await client.listPrompts();
    results.prompts = prompts;

    if (!opts.json) {
      console.log(formatHeader("\n  Prompts"));
      console.log(chalk.dim("  " + "─".repeat(50)));
      if (prompts.length === 0) {
        console.log(formatDim("  (none)"));
      }
      for (const p of prompts) {
        const args = p.arguments?.map((a) => a.name).join(", ") || "";
        console.log(`  ${chalk.bold.magenta(p.name)}  ${formatDim(p.description || "")}`);
        if (args) {
          console.log(`    ${formatDim(`args: ${args}`)}`);
        }
      }
    }
  }

  if (opts.json) {
    console.log(JSON.stringify(type === "all" ? results : results[type], null, 2));
  }

  console.log("");
}
