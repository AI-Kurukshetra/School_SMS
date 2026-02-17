import { createClient } from "@supabase/supabase-js";

const DEFAULT_TIMEOUT_MS = 7000;

const withTimeout = async (
  input: RequestInfo | URL,
  init?: RequestInit
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  const signal = controller.signal;
  const upstreamSignal = init?.signal;
  const abortHandler = () => controller.abort();

  if (upstreamSignal) {
    if (upstreamSignal.aborted) {
      controller.abort();
    } else {
      upstreamSignal.addEventListener("abort", abortHandler, { once: true });
    }
  }

  try {
    return await fetch(input, { ...init, signal });
  } finally {
    clearTimeout(timeoutId);
    if (upstreamSignal) {
      upstreamSignal.removeEventListener("abort", abortHandler);
    }
  }
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing Supabase server environment variables.");
}

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
  },
  global: {
    fetch: withTimeout,
  },
});
