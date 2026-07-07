import type { AIProvider } from "./types";
import { mockProvider } from "./mockProvider";
// import { claudeProvider } from "./claudeProvider";

/**
 * Active AI provider for the app.
 *
 * MVP default: mockProvider (deterministic heuristics, no API key needed).
 * To use a real LLM, set ANTHROPIC_API_KEY in web/.env.local and swap the
 * export below for `claudeProvider` — the interface is identical.
 */
export const aiProvider: AIProvider = mockProvider;

export * from "./types";
