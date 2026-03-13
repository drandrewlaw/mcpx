import React from "react";
import { render } from "ink";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { App } from "../ui/App.js";

export async function exploreCommand(client: Client) {
  const { waitUntilExit } = render(React.createElement(App, { client }));
  await waitUntilExit();
}
