import "server-only";

export interface RateLimiter {
  limit(opts: { key: string; delta: number }): Promise<{ success: boolean }>;
}

// Keep raw email addresses and network addresses out of the counter keys.
export async function counterKey(kind: string, value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return kind + ":" + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}
