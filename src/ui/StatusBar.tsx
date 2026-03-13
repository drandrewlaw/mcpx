import React from "react";
import { Box, Text } from "ink";

interface StatusBarProps {
  serverName: string;
  serverVersion: string;
  toolCount: number;
  resourceCount: number;
  promptCount: number;
  latencyMs?: number;
}

export function StatusBar({
  serverName,
  serverVersion,
  toolCount,
  resourceCount,
  promptCount,
  latencyMs,
}: StatusBarProps) {
  const latencyColor =
    latencyMs === undefined ? "gray" : latencyMs < 100 ? "green" : latencyMs < 500 ? "yellow" : "red";

  return (
    <Box borderStyle="single" borderColor="gray" paddingX={1} flexDirection="row" justifyContent="space-between">
      <Text>
        <Text color="cyan" bold>{serverName}</Text>
        <Text color="gray"> v{serverVersion}</Text>
      </Text>
      <Text>
        <Text color="cyan">{toolCount}</Text><Text color="gray"> tools  </Text>
        <Text color="yellow">{resourceCount}</Text><Text color="gray"> resources  </Text>
        <Text color="magenta">{promptCount}</Text><Text color="gray"> prompts</Text>
        {latencyMs !== undefined && (
          <Text>  <Text color={latencyColor}>{latencyMs.toFixed(0)}ms</Text></Text>
        )}
      </Text>
    </Box>
  );
}
