import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { BEACH_WEDDING } from "@/lib/look/demo";
import { turn } from "../turn.fixture";
import { geminiProvider } from "./gemini";

/** A local stand-in for Google's API, so the test sees exactly what would leave the server. */
let server: Server | undefined;
const seen: { url: string; headers: IncomingHttpHeaders; body: Record<string, unknown> }[] = [];

async function answering(status: number, body: unknown, delayMs = 0) {
  seen.length = 0;
  server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    seen.push({ url: request.url ?? "", headers: request.headers, body: JSON.parse(text) });
    setTimeout(() => {
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(JSON.stringify(body));
    }, delayMs);
  });
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  return geminiProvider("test-key", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
}
const completed = (text: string) => ({
  id: "",
  status: "completed",
  steps: [{ type: "model_output", content: [{ type: "text", text }] }],
});
const signal = () => AbortSignal.timeout(3000);

afterEach(() => {
  server?.closeAllConnections();
  server?.close();
});

/** Every keyword used anywhere in a JSON Schema, ignoring property names. */
function keywords(schema: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(schema)) schema.forEach((item) => keywords(item, found));
  else if (schema && typeof schema === "object") {
    for (const [key, value] of Object.entries(schema)) {
      found.add(key);
      if (key === "properties") Object.values(value).forEach((item) => keywords(item, found));
      else if (key !== "enum" && key !== "required") keywords(value, found);
    }
  }
  return found;
}

describe("Gemini provider", () => {
  it("returns the model's JSON, and tells Google not to store the conversation", async () => {
    const reply = { type: "look", look: BEACH_WEDDING };
    const provider = await answering(200, completed(JSON.stringify(reply)));
    const history = [{ request: "חתונה בחוף", reply: reply as never }];
    expect(await provider(turn("נעליים אחרות", { history }), { signal: signal() })).toEqual(reply);

    const [{ body, headers, url }] = seen;
    expect(body.store).toBe(false);
    expect(body.model).toBe("gemini-3.8-flash");
    expect(body).not.toHaveProperty("previous_interaction_id");
    expect(body.input).toContain("נעליים אחרות");
    expect(body.input).toContain("חתונה בחוף");
    expect(headers["x-goog-api-key"]).toBe("test-key");
    expect(url).not.toContain("test-key");
  });

  it("sends a schema that uses only documented keywords", async () => {
    const provider = await answering(200, completed("{}"));
    await provider(turn("חתונה"), { signal: signal() });
    const { schema } = seen[0].body.response_format as { schema: unknown };
    const documented = ["type", "properties", "items", "required", "enum", "anyOf"];
    documented.push("minItems", "maxItems", "additionalProperties");
    expect([...keywords(schema)].filter((keyword) => !documented.includes(keyword))).toEqual([]);
    // Only our own code may decide that a request cannot be met.
    expect(JSON.stringify(schema)).not.toContain("impossible");
  });

  it("returns something invalid, not an error, when the text is not JSON", async () => {
    const provider = await answering(200, completed("סליחה, אין לי תשובה"));
    expect(await provider(turn("חתונה"), { signal: signal() })).toBeNull();
  });
  it("throws once, without retrying, when the quota is used up", async () => {
    const provider = await answering(429, { error: { code: "quota_exceeded", message: "quota" } });
    await expect(provider(turn("חתונה"), { signal: signal() })).rejects.toThrow();
    expect(seen).toHaveLength(1);
  });
  it("throws when the answer was cut off or blocked", async () => {
    const provider = await answering(200, { id: "", status: "incomplete", steps: [] });
    await expect(provider(turn("חתונה"), { signal: signal() })).rejects.toThrow("incomplete");
  });
  it("stops waiting when the deadline passes", async () => {
    const provider = await answering(200, completed("{}"), 2000);
    const started = Date.now();
    await expect(provider(turn("חתונה"), { signal: AbortSignal.timeout(100) })).rejects.toThrow();
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
