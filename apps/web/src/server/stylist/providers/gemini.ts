import "server-only";
import { GoogleGenAI } from "@google/genai";
import { buildInput, INSTRUCTIONS, replyJsonSchema } from "../prompt";
import type { Provider } from "../turn";

const MODEL = "gemini-3.8-flash";

export function geminiProvider(apiKey: string, baseUrl?: string): Provider {
  const client = new GoogleGenAI({ apiKey, httpOptions: { baseUrl } });
  const schema = replyJsonSchema();

  return async (turn, { signal, problem }) => {
    const interaction = await client.interactions.create(
      {
        model: MODEL,
        // Google keeps every interaction unless told not to. Ours live only in our database.
        store: false,
        system_instruction: INSTRUCTIONS,
        input: buildInput(turn, new Date(), problem),
        response_format: { type: "text", mime_type: "application/json", schema },
        // The output limit includes the model's thinking.
        generation_config: { thinking_level: "low", max_output_tokens: 6000 },
      },
      // The service owns the deadline and the second attempt.
      { signal, retries: { strategy: "none" } },
    );
    if (interaction.status !== "completed" || !interaction.output_text) {
      throw new Error(`Gemini returned no answer (status: ${interaction.status})`);
    }
    try {
      return JSON.parse(interaction.output_text);
    } catch {
      return null; // Not JSON: breaks the contract, so the service asks once more.
    }
  };
}
