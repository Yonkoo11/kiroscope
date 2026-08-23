const SOURCES = Object.freeze({
  configuration: "https://kiro.dev/docs/cli/chat/configuration/",
  customAgents: "https://kiro.dev/docs/custom-agents/",
  mcp: "https://kiro.dev/docs/mcp/configuration/",
});
const MAX_REQUEST_BYTES = 64 * 1024;
const MAX_RESPONSE_BYTES = 256 * 1024;

function response(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function errorResponse(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } })}\n`);
}

async function readSource(sourceId) {
  const url =
    sourceId === "configuration"
      ? SOURCES.configuration
      : sourceId === "customAgents"
        ? SOURCES.customAgents
        : sourceId === "mcp"
          ? SOURCES.mcp
          : undefined;
  if (url === undefined) throw new Error("Unknown allowlisted Kiro source");
  const sourceResponse = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!sourceResponse.ok) throw new Error(`Official Kiro source returned HTTP ${sourceResponse.status}`);
  if (sourceResponse.body === null) throw new Error("Official Kiro source returned an empty body");
  const reader = sourceResponse.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      throw new Error("Official Kiro source exceeded the response limit");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const html = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const text = html
    .replace(/<script[\s\S]*?<\/script>/giu, " ")
    .replace(/<style[\s\S]*?<\/style>/giu, " ")
    .replace(/<[^>]+>/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 20_000);
  return { url, text };
}

async function handle(message) {
  if (message.method === "initialize") {
    response(message.id, {
      protocolVersion: "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "kiroscope-kiro-docs", version: "0.1.0" },
    });
    return;
  }
  if (message.method === "tools/list") {
    response(message.id, {
      tools: [
        {
          name: "list_kiro_sources",
          description: "List the fixed official Kiro documentation sources used by KiroScope.",
          inputSchema: { type: "object", additionalProperties: false, properties: {} },
        },
        {
          name: "read_kiro_source",
          description: "Read one allowlisted official Kiro documentation page with bounded output.",
          inputSchema: {
            type: "object",
            additionalProperties: false,
            required: ["sourceId"],
            properties: { sourceId: { enum: Object.keys(SOURCES) } },
          },
        },
      ],
    });
    return;
  }
  if (message.method === "tools/call") {
    if (message.params?.name === "list_kiro_sources") {
      response(message.id, { content: [{ type: "text", text: JSON.stringify(SOURCES) }] });
      return;
    }
    if (message.params?.name === "read_kiro_source") {
      const source = await readSource(message.params.arguments?.sourceId);
      response(message.id, { content: [{ type: "text", text: JSON.stringify(source) }] });
      return;
    }
    errorResponse(message.id, -32602, "Unknown tool");
    return;
  }
  if (message.id !== undefined) errorResponse(message.id, -32601, "Method not found");
}

async function processLine(line) {
  if (Buffer.byteLength(line) > MAX_REQUEST_BYTES) {
    errorResponse(null, -32600, "MCP request exceeded the byte limit");
    return;
  }
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    errorResponse(null, -32700, "Invalid MCP request");
    return;
  }
  try {
    await handle(message);
  } catch {
    errorResponse(message.id ?? null, -32603, "MCP tool failed safely");
  }
}

process.stdin.setEncoding("utf8");
let pending = "";
for await (const chunk of process.stdin) {
  pending += chunk;
  if (!pending.includes("\n") && Buffer.byteLength(pending) > MAX_REQUEST_BYTES) {
    errorResponse(null, -32600, "MCP request exceeded the byte limit");
    pending = "";
    continue;
  }
  const lines = pending.split("\n");
  pending = lines.pop() ?? "";
  for (const line of lines) {
    if (line.length === 0) continue;
    await processLine(line);
  }
}
if (pending.length > 0) await processLine(pending);
