const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const PRIMARY_MODEL = "openai/gpt-oss-120b";
const FALLBACK_MODEL = "openai/gpt-oss-20b";

function buildPrompt(spec: string, implementation: string): string {
  const implLine =
    implementation && implementation.trim().length > 0
      ? `Implementation behavior: ${implementation}`
      : `Implementation behavior: (empty)`;

  return `You are a test engineer for embedded automotive systems (ECUs, telematics).

Requirement: ${spec}

Generate 6-8 test cases covering: (1) normal/functional behavior, (2) boundary/edge cases, (3) failure/negative scenarios, (4) timing constraints if the spec mentions any. Reference exact numeric values from the requirement wherever possible.

${implLine}
(If this is empty, set every verdict to 'Not Evaluated' and reasoning to 'No implementation provided'.)

For each test case, compare it against the implementation behavior and decide a verdict: PASS, FAIL, or Not Evaluated, with a one-line reasoning that references the specific values involved.

Return ONLY a valid JSON array, no markdown fences, no extra text, in this exact shape:
[
  {
    "id": "TC1",
    "description": "...",
    "test_type": "functional | boundary | failure | timing",
    "input_conditions": "...",
    "expected_result": "...",
    "verdict": "PASS | FAIL | Not Evaluated",
    "reasoning": "..."
  }
]`;
}

async function callGroq(
  apiKey: string,
  prompt: string,
  model: string
): Promise<{ ok: true; text: string } | { ok: false; status: number; error: string }> {
  const url = "https://api.groq.com/openai/v1/chat/completions";
  const body = JSON.stringify({
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body,
  });

  if (!resp.ok) {
    let detail = "";
    try {
      const errBody = await resp.json();
      detail = errBody?.error?.message ?? JSON.stringify(errBody);
    } catch {
      try {
        detail = await resp.text();
      } catch {
        detail = `HTTP ${resp.status}`;
      }
    }
    return { ok: false, status: resp.status, error: detail };
  }

  const data = await resp.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  if (!text) {
    return { ok: false, status: 200, error: "Groq returned an empty response." };
  }
  return { ok: true, text };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { spec, implementation } = await req.json();

    if (!spec || typeof spec !== "string" || spec.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "A requirement/spec is required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GROQ_API_KEY secret is not configured." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = buildPrompt(spec, implementation ?? "");

    // Retry up to 2 more times on 503, with a 1-second pause.
    let lastError = "";
    let lastStatus = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      const result = await callGroq(apiKey, prompt, PRIMARY_MODEL);
      if (result.ok) {
        return new Response(
          JSON.stringify({ text: result.text }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      lastError = result.error;
      lastStatus = result.status;
      if (result.status === 503 && attempt < 2) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      // Non-503 error: return the exact error text immediately.
      if (result.status !== 503) {
        return new Response(
          JSON.stringify({ error: lastError }),
          { status: lastStatus === 200 ? 502 : lastStatus, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // 503 after all retries exhausted: break to fallback.
      break;
    }

    // Fallback to the smaller model for one final attempt.
    const fallbackResult = await callGroq(apiKey, prompt, FALLBACK_MODEL);
    if (fallbackResult.ok) {
      return new Response(
        JSON.stringify({ text: fallbackResult.text }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: fallbackResult.error || lastError || "Unknown error calling Groq." }),
      { status: fallbackResult.status === 200 ? 502 : fallbackResult.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});