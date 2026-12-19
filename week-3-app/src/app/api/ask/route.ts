import { handleAsk } from "@/lib/ai/ask";

// "Find my night" (ADR 0004–0006). The OpenRouter key is read here, on the server only.
export const maxDuration = 30;

export async function POST(request: Request) {
  return handleAsk(request, {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    apiKey: process.env.OPENROUTER_API_KEY,
  });
}
