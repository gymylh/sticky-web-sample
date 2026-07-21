import { client } from "./client";

/**
 * Wraps a Sanity GROQ fetch so CMS/network failures degrade to a safe
 * fallback instead of throwing and breaking page render (NFR-ALMI-001/006).
 */
export async function safeFetch<T>(
  query: string,
  params: Record<string, unknown>,
  fallback: T
): Promise<T> {
  try {
    const result = await client.fetch<T>(query, params);
    return result ?? fallback;
  } catch (error) {
    console.error("Sanity fetch failed:", error);
    return fallback;
  }
}
