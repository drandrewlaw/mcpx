import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import chalk from "chalk";
import { formatMs, formatError, formatSuccess, formatToolName, formatHeader } from "../utils/format.js";
import { startTimer } from "../utils/timing.js";
import { getServerInfo } from "../client.js";

export async function testCommand(client: Client) {
  let passed = 0;
  let failed = 0;

  console.log(formatHeader("\n  MCP Server Health Check"));
  console.log(chalk.dim("  " + "═".repeat(50)));

  // Test 1: Server info
  const info = await getServerInfo(client);
  console.log(formatSuccess(`Server: ${info.name} v${info.version}`));
  passed++;

  // Test 2: Capabilities
  const capsStr = Object.entries(info.capabilities)
    .filter(([_, v]) => v)
    .map(([k]) => k)
    .join(", ");
  console.log(formatSuccess(`Capabilities: ${capsStr || "(none)"}`));
  passed++;

  // Test 3: List tools
  const caps = client.getServerCapabilities();
  if (caps?.tools) {
    try {
      const elapsed = startTimer();
      const { tools } = await client.listTools();
      const ms = elapsed();
      console.log(formatSuccess(`Listed ${tools.length} tools ${chalk.dim(`(${formatMs(ms)})`)}`));
      passed++;

      // Test each tool has valid schema
      for (const tool of tools) {
        if (!tool.name) {
          console.log(formatError(`Tool missing name`));
          failed++;
          continue;
        }
        if (!tool.inputSchema) {
          console.log(chalk.yellow(`  ⚠ ${formatToolName(tool.name)} has no input schema`));
        }
        passed++;
      }
    } catch (err: any) {
      console.log(formatError(`listTools failed: ${err.message}`));
      failed++;
    }
  }

  // Test 4: List resources
  if (caps?.resources) {
    try {
      const elapsed = startTimer();
      const { resources } = await client.listResources();
      const ms = elapsed();
      console.log(formatSuccess(`Listed ${resources.length} resources ${chalk.dim(`(${formatMs(ms)})`)}`));
      passed++;
    } catch (err: any) {
      console.log(formatError(`listResources failed: ${err.message}`));
      failed++;
    }
  }

  // Test 5: List prompts
  if (caps?.prompts) {
    try {
      const elapsed = startTimer();
      const { prompts } = await client.listPrompts();
      const ms = elapsed();
      console.log(formatSuccess(`Listed ${prompts.length} prompts ${chalk.dim(`(${formatMs(ms)})`)}`));
      passed++;
    } catch (err: any) {
      console.log(formatError(`listPrompts failed: ${err.message}`));
      failed++;
    }
  }

  // Summary
  console.log(chalk.dim("\n  " + "─".repeat(50)));
  const total = passed + failed;
  if (failed === 0) {
    console.log(formatSuccess(`All ${total} checks passed`));
  } else {
    console.log(formatError(`${failed}/${total} checks failed`));
  }
  console.log("");

  if (failed > 0) process.exit(1);
}
