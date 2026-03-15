import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "../prompt/system.js";
import type { TranslateInput, TranslateOutput } from "../types/index.js";

const client = new Anthropic();

function formatInput(input: TranslateInput): string {
  let prompt = `Translate the following text to ${input.target_language}:\n\n${input.text}`;
  if (input.source_language) {
    prompt += `\n\nSource language: ${input.source_language}`;
  }
  if (input.domain) {
    prompt += `\n\nDomain/context: ${input.domain}`;
  }
  return prompt;
}

function parseOutput(raw: string): TranslateOutput {
  const cleaned = raw.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(cleaned) as TranslateOutput;
}

export async function handleTranslate(input: TranslateInput): Promise<TranslateOutput> {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: formatInput(input) }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
  return parseOutput(raw);
}
