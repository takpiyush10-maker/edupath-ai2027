// Amazon Bedrock call path (server-side only). Uses the Amplify
// integration env vars BEDROCK_REGION and BEDROCK_MODEL_ID, and IAM
// credentials from the environment role or the local AWS login.
// Every reply is validated by the caller before it is stored.

import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { generateText } from "ai";

export function bedrockEnabled(): boolean {
  return Boolean(process.env.BEDROCK_REGION && process.env.BEDROCK_MODEL_ID);
}

export async function askBedrock(prompt: string): Promise<string | null> {
  if (!bedrockEnabled()) return null;
  try {
    const bedrock = createAmazonBedrock({
      region: process.env.BEDROCK_REGION,
      credentialProvider: fromNodeProviderChain(),
    });
    const { text } = await generateText({
      model: bedrock(process.env.BEDROCK_MODEL_ID!),
      prompt,
    });
    return text;
  } catch (error) {
    console.error("Bedrock call failed", error);
    return null;
  }
}

export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}
