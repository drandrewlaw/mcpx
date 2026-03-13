import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import chalk from "chalk";
import { formatJson, formatError, formatSuccess, formatMs, formatHeader } from "../utils/format.js";
import { startTimer } from "../utils/timing.js";

export async function callCommand(
  client: Client,
  toolName: string,
  argsJson: string,
  opts: { json?: boolean }
) {
  let args: Record<string, unknown>;
  try {
    args = argsJson ? JSON.parse(argsJson) : {};
  } catch {
    console.error(formatError("Invalid JSON arguments"));
    process.exit(1);
  }

  const elapsed = startTimer();

  try {
    const result = await client.callTool({ name: toolName, arguments: args });
    const ms = elapsed();

    if (opts.json) {
      console.log(JSON.stringify({ result, latencyMs: ms }, null, 2));
      return;
    }

    console.log(formatHeader(`\n  Result from ${chalk.cyan(toolName)}`));
    console.log(chalk.dim("  " + "─".repeat(50)));

    if (result.isError) {
      console.log(formatError("Tool returned an error:"));
    }

    for (const content of result.content as Array<{ type: string; text?: string }>) {
      if (content.type === "text") {
        // Try to parse as JSON for pretty printing
        try {
          const parsed = JSON.parse(content.text!);
          console.log("  " + formatJson(parsed).split("\n").join("\n  "));
        } catch {
          console.log("  " + content.text);
        }
      } else {
        console.log("  " + JSON.stringify(content, null, 2));
      }
    }

    console.log(chalk.dim(`\n  Completed in ${formatMs(ms)}\n`));
  } catch (err: any) {
    console.error(formatError(`Failed to call tool: ${err.message}`));
    process.exit(1);
  }
}
