import React from "react";
import { Box, Text } from "ink";

interface ResultViewProps {
  content: string;
  isError?: boolean;
}

export function ResultView({ content, isError }: ResultViewProps) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <Text color={isError ? "red" : "white"}>{content}</Text>
    </Box>
  );
}
