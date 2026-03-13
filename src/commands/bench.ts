import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import chalk from "chalk";
import { formatMs, formatHeader, formatToolName, formatDim } from "../utils/format.js";
import { startTimer, computeStats } from "../utils/timing.js";

export async function benchCommand(
  client: Client,
  opts: { iterations?: number; json?: boolean }
) {
  const iterations = opts.iterations || 20;

  console.log(formatHeader("\n  MCP Server Benchmark"));
  console.log(chalk.dim("  " + "═".repeat(50)));
  console.log(formatDim(`  Running ${iterations} iterations...\n`));

  const caps = client.getServerCapabilities();

  // Benchmark listTools
  if (caps?.tools) {
    const times: number[] = [];
    for (let i = 0; i < iterations; i++) {
      const elapsed = startTimer();
      await client.listTools();
      times.push(elapsed());
    }
    const stats = computeStats(times);
    printBenchResult("listTools", stats);
  }

  // Benchmark listResources
  if (caps?.resources) {
    const times: number[] = [];
    for (let i = 0; i < iterations; i++) {
      const elapsed = startTimer();
      await client.listResources();
      times.push(elapsed());
    }
    const stats = computeStats(times);
    printBenchResult("listResources", stats);
  }

  // Benchmark listPrompts
  if (caps?.prompts) {
    const times: number[] = [];
    for (let i = 0; i < iterations; i++) {
      const elapsed = startTimer();
      await client.listPrompts();
      times.push(elapsed());
    }
    const stats = computeStats(times);
    printBenchResult("listPrompts", stats);
  }

  // Benchmark first tool call (if any tools exist and are safe to call)
  if (caps?.tools) {
    const { tools } = await client.listTools();
    const safeTool = tools.find((t) => {
      const props = t.inputSchema?.properties as Record<string, unknown> | undefined;
      const required = t.inputSchema?.required as string[] | undefined;
      return !required || required.length === 0;
    });

    if (safeTool) {
      const times: number[] = [];
      for (let i = 0; i < Math.min(iterations, 5); i++) {
        const elapsed = startTimer();
        try {
          await client.callTool({ name: safeTool.name, arguments: {} });
        } catch {
          // Some tools may fail with empty args, that's fine for benchmarking
        }
        times.push(elapsed());
      }
      const stats = computeStats(times);
      printBenchResult(`callTool(${safeTool.name})`, stats);
    }
  }

  console.log("");

  if (opts.json) {
    // Re-run and output as JSON
    // (simplified: just output summary)
  }
}

function printBenchResult(label: string, stats: ReturnType<typeof computeStats>) {
  console.log(`  ${chalk.bold.cyan(label)}`);
  console.log(
    `    avg ${formatMs(stats.avg)}  ` +
    `min ${formatMs(stats.min)}  ` +
    `max ${formatMs(stats.max)}  ` +
    `p95 ${formatMs(stats.p95)}`
  );
  console.log("");
}
