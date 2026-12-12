import type { TestCase } from "@/lib/types";

const EDGE_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-tests`;

function stripFences(text: string): string {
  let cleaned = text.trim();
  // Remove leading markdown fence (```json or ```)
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "");
  // Remove trailing fence
  cleaned = cleaned.replace(/\n?```\s*$/i, "");
  return cleaned.trim();
}

export async function generateTests(
  spec: string,
  implementation: string
): Promise<TestCase[]> {
  const resp = await fetch(EDGE_FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ spec, implementation }),
  });

  const data = await resp.json().catch(() => ({}));

  if (!resp.ok) {
    const msg = data?.error ?? `Request failed (${resp.status})`;
    throw new Error(msg);
  }

  const rawText: string = data?.text ?? "";
  if (!rawText) {
    throw new Error("The API returned an empty response.");
  }

  const jsonStr = stripFences(rawText);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error("The API response was not valid JSON and could not be parsed.");
  }

  if (!Array.isArray(parsed)) {
    throw new Error("The API response was not a JSON array as expected.");
  }

  return parsed as TestCase[];
}

export function exportCsv(testCases: TestCase[]): void {
  const headers = [
    "ID",
    "Description",
    "Test Type",
    "Input Conditions",
    "Expected Result",
    "Verdict",
    "Reasoning",
  ];

  const escapeCsv = (val: string): string => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = testCases.map((tc) =>
    [
      tc.id,
      tc.description,
      tc.test_type,
      tc.input_conditions,
      tc.expected_result,
      tc.verdict,
      tc.reasoning,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `verispec-test-cases-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
