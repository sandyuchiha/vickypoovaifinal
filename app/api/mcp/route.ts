import { NextResponse } from "next/server";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export const runtime = "nodejs";
export const maxDuration = 60;

async function withClient<T>(fn: (c: Client) => Promise<T>): Promise<T> {
  const url = process.env.MCP_SERVER_URL;
  if (!url) throw new Error("MCP_SERVER_URL is not set");

  const client = new Client({ name: "my-mcp-app", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url)));
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

// GET -> list available tools
export async function GET() {
  try {
    const tools = await withClient((c) => c.listTools());
    return NextResponse.json(tools);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// POST { name, arguments } -> call a tool
export async function POST(req: Request) {
  try {
    const { name, arguments: args } = await req.json();
    if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
    const result = await withClient((c) => c.callTool({ name, arguments: args ?? {} }));
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
