import React from "react";
import { Box, Text, useInput } from "ink";

interface Tool {
  name: string;
  description?: string;
}

interface ToolListProps {
  tools: Tool[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onExecute: (index: number) => void;
  height: number;
}

export function ToolList({ tools, selectedIndex, onSelect, onExecute, height }: ToolListProps) {
  // Scrolling window
  const visibleCount = Math.max(1, height - 2);
  const scrollOffset = Math.max(0, Math.min(selectedIndex - Math.floor(visibleCount / 2), tools.length - visibleCount));
  const visible = tools.slice(scrollOffset, scrollOffset + visibleCount);

  useInput((input, key) => {
    if (input === "j" || key.downArrow) {
      onSelect(Math.min(selectedIndex + 1, tools.length - 1));
    } else if (input === "k" || key.upArrow) {
      onSelect(Math.max(selectedIndex - 1, 0));
    } else if (key.return) {
      onExecute(selectedIndex);
    }
  });

  return (
    <Box flexDirection="column">
      <Text bold color="white"> Tools</Text>
      <Text color="gray"> {"─".repeat(40)}</Text>
      {visible.map((tool, i) => {
        const realIndex = scrollOffset + i;
        const isSelected = realIndex === selectedIndex;
        return (
          <Box key={tool.name}>
            <Text color={isSelected ? "cyan" : "white"}>
              {isSelected ? " ▸ " : "   "}
              <Text bold={isSelected}>{tool.name}</Text>
            </Text>
          </Box>
        );
      })}
      {tools.length > visibleCount && (
        <Text color="gray"> {scrollOffset + 1}-{Math.min(scrollOffset + visibleCount, tools.length)} of {tools.length}</Text>
      )}
    </Box>
  );
}
