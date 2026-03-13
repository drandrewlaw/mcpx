import React from "react";
import { Box, Text } from "ink";
import TextInput from "ink-text-input";

interface ToolDetailProps {
  name: string;
  description?: string;
  inputSchema?: {
    properties?: Record<string, { type?: string; description?: string }>;
    required?: string[];
  };
  inputValue: string;
  onInputChange: (val: string) => void;
  onSubmit: (val: string) => void;
  result?: string;
  error?: string;
  latencyMs?: number;
  isLoading: boolean;
}

export function ToolDetail({
  name,
  description,
  inputSchema,
  inputValue,
  onInputChange,
  onSubmit,
  result,
  error,
  latencyMs,
  isLoading,
}: ToolDetailProps) {
  const properties = inputSchema?.properties || {};
  const required = inputSchema?.required || [];

  return (
    <Box flexDirection="column" paddingLeft={1}>
      <Text bold color="cyan">{name}</Text>
      {description && <Text color="gray">{description}</Text>}

      {Object.keys(properties).length > 0 && (
        <Box flexDirection="column" marginTop={1}>
          <Text bold color="white">Parameters:</Text>
          {Object.entries(properties).map(([key, val]) => (
            <Text key={key}>
              <Text color="yellow">{key}</Text>
              <Text color="gray">: {val.type || "any"}</Text>
              {required.includes(key) && <Text color="red"> *</Text>}
              {val.description && <Text color="gray"> — {val.description}</Text>}
            </Text>
          ))}
        </Box>
      )}

      <Box marginTop={1}>
        <Text color="white">Args (JSON): </Text>
        {!isLoading && <TextInput value={inputValue} onChange={onInputChange} onSubmit={onSubmit} />}
        {isLoading && <Text color="yellow">Executing...</Text>}
      </Box>

      {error && (
        <Box marginTop={1}>
          <Text color="red"> {error}</Text>
        </Box>
      )}

      {result && (
        <Box flexDirection="column" marginTop={1}>
          <Text bold color="white">Result {latencyMs !== undefined && <Text color="gray">({latencyMs.toFixed(0)}ms)</Text>}</Text>
          <Text color="gray">{"─".repeat(40)}</Text>
          <Text>{result}</Text>
        </Box>
      )}
    </Box>
  );
}
