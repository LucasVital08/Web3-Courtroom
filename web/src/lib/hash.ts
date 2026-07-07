import { keccak256, toBytes, toHex } from "viem";
import type { Hash32 } from "@/lib/types";

/**
 * Hash utilities — the heart of the "proofs on-chain" story.
 * Only these 32-byte digests ever touch the blockchain; the underlying
 * content stays wherever the user keeps it.
 */

/** keccak256 of a UTF-8 string (matches `keccak256(bytes(content))` in Solidity). */
export function hashText(text: string): Hash32 {
  return keccak256(toBytes(text));
}

/** keccak256 of a file's raw bytes, computed entirely in the browser. */
export async function hashFile(file: File): Promise<Hash32> {
  const buffer = await file.arrayBuffer();
  return keccak256(toHex(new Uint8Array(buffer)));
}

/** keccak256 of a canonical JSON serialization (used for AI opinions). */
export function hashJson(value: unknown): Hash32 {
  return hashText(JSON.stringify(value));
}

export function isValidHash(value: string): value is Hash32 {
  return /^0x[0-9a-fA-F]{64}$/.test(value);
}
