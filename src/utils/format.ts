import chalk from "chalk";

export function formatJson(obj: unknown): string {
  const json = JSON.stringify(obj, null, 2);
  return json
    .replace(/"([^"]+)":/g, `${chalk.cyan('"$1"')}:`)
    .replace(/: "([^"]*)"/g, `: ${chalk.green('"$1"')}`)
    .replace(/: (\d+)/g, `: ${chalk.yellow("$1")}`)
    .replace(/: (true|false)/g, `: ${chalk.magenta("$1")}`)
    .replace(/: null/g, `: ${chalk.dim("null")}`);
}

export function formatToolName(name: string): string {
  return chalk.bold.cyan(name);
}

export function formatError(msg: string): string {
  return chalk.red(`  ${msg}`);
}

export function formatSuccess(msg: string): string {
  return chalk.green(`  ${msg}`);
}

export function formatDim(msg: string): string {
  return chalk.dim(msg);
}

export function formatHeader(msg: string): string {
  return chalk.bold.white(msg);
}

export function formatMs(ms: number): string {
  if (ms < 100) return chalk.green(`${ms.toFixed(0)}ms`);
  if (ms < 500) return chalk.yellow(`${ms.toFixed(0)}ms`);
  return chalk.red(`${ms.toFixed(0)}ms`);
}

export function printTable(rows: string[][]): string {
  if (rows.length === 0) return "";
  const colWidths = rows[0].map((_, i) =>
    Math.max(...rows.map((r) => stripAnsi(r[i] || "").length))
  );
  return rows
    .map((row) =>
      row.map((cell, i) => {
        const stripped = stripAnsi(cell);
        const pad = colWidths[i] - stripped.length;
        return cell + " ".repeat(Math.max(0, pad));
      }).join("  ")
    )
    .join("\n");
}

function stripAnsi(str: string): string {
  return str.replace(/\x1b\[[0-9;]*m/g, "");
}
