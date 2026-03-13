import React, { useState, useEffect } from "react";
import { Box, Text, useApp, useInput, useStdout } from "ink";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StatusBar } from "./StatusBar.js";
import { ToolList } from "./ToolList.js";
import { ToolDetail } from "./ToolDetail.js";
import { getServerInfo } from "../client.js";
import { startTimer } from "../utils/timing.js";

interface Tool {
  name: string;
  description?: string;
  inputSchema?: any;
}

interface AppProps {
  client: Client;
}

type View = "list" | "detail";

export function App({ client }: AppProps) {
  const { exit } = useApp();
  const { stdout } = useStdout();
  const height = stdout?.rows || 24;

  const [serverName, setServerName] = useState("connecting...");
  const [serverVersion, setServerVersion] = useState("");
  const [tools, setTools] = useState<Tool[]>([]);
  const [resourceCount, setResourceCount] = useState(0);
  const [promptCount, setPromptCount] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [view, setView] = useState<View>("list");
  const [inputValue, setInputValue] = useState("{}");
  const [result, setResult] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [latencyMs, setLatencyMs] = useState<number | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [connectLatency, setConnectLatency] = useState<number | undefined>();

  useEffect(() => {
    (async () => {
      const elapsed = startTimer();
      const info = await getServerInfo(client);
      setServerName(info.name);
      setServerVersion(info.version);
      setConnectLatency(elapsed());

      const caps = client.getServerCapabilities();

      if (caps?.tools) {
        const { tools } = await client.listTools();
        setTools(tools);
      }
      if (caps?.resources) {
        const { resources } = await client.listResources();
        setResourceCount(resources.length);
      }
      if (caps?.prompts) {
        const { prompts } = await client.listPrompts();
        setPromptCount(prompts.length);
      }
    })();
  }, []);

  useInput((input, key) => {
    if (input === "q") {
      exit();
      return;
    }
    if (key.escape && view === "detail") {
      setView("list");
      setResult(undefined);
      setError(undefined);
      return;
    }
  });

  const handleExecute = (index: number) => {
    setView("detail");
    setSelectedIndex(index);
    setResult(undefined);
    setError(undefined);
    setInputValue("{}");
  };

  const handleSubmit = async (argsStr: string) => {
    const tool = tools[selectedIndex];
    if (!tool) return;

    setIsLoading(true);
    setError(undefined);
    setResult(undefined);

    try {
      const args = argsStr.trim() ? JSON.parse(argsStr) : {};
      const elapsed = startTimer();
      const res = await client.callTool({ name: tool.name, arguments: args });
      const ms = elapsed();
      setLatencyMs(ms);

      const text = (res.content as Array<{ type: string; text?: string }>)
        .map((c) => {
          if (c.type === "text") {
            try {
              return JSON.stringify(JSON.parse(c.text!), null, 2);
            } catch {
              return c.text;
            }
          }
          return JSON.stringify(c, null, 2);
        })
        .join("\n");

      if (res.isError) {
        setError(text);
      } else {
        setResult(text);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedTool = tools[selectedIndex];

  return (
    <Box flexDirection="column" height={height}>
      <StatusBar
        serverName={serverName}
        serverVersion={serverVersion}
        toolCount={tools.length}
        resourceCount={resourceCount}
        promptCount={promptCount}
        latencyMs={connectLatency}
      />

      <Box flexGrow={1} flexDirection="row">
        {view === "list" && (
          <Box width="100%">
            <ToolList
              tools={tools}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
              onExecute={handleExecute}
              height={height - 4}
            />
          </Box>
        )}

        {view === "detail" && selectedTool && (
          <Box width="100%">
            <ToolDetail
              name={selectedTool.name}
              description={selectedTool.description}
              inputSchema={selectedTool.inputSchema}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSubmit={handleSubmit}
              result={result}
              error={error}
              latencyMs={latencyMs}
              isLoading={isLoading}
            />
          </Box>
        )}
      </Box>

      <Box>
        <Text color="gray">
          {view === "list"
            ? " j/k: navigate  enter: select  q: quit"
            : " enter: execute  esc: back  q: quit"}
        </Text>
      </Box>
    </Box>
  );
}
