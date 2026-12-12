import type { TestCase, Verdict } from "@/lib/types";

interface ResultsTableProps {
  testCases: TestCase[];
  selectedId?: string;
  onSelect?: (testCase: TestCase) => void;
}

const verdictStyles: Record<Verdict, string> = {
  PASS: "border-pass/30 bg-pass-container text-on-pass-container",
  FAIL: "border-fail/30 bg-fail-container text-on-fail-container",
  "Not Evaluated": "border-outline bg-neutral-container text-on-neutral-container",
};

const typeStyles: Record<string, string> = {
  functional: "text-primary",
  boundary: "text-warning",
  failure: "text-fail",
  timing: "text-secondary",
};

export function ResultsTable({ testCases, selectedId, onSelect }: ResultsTableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-outline-variant font-mono text-mono-sm uppercase text-on-surface-variant">
            <th className="w-24 py-3 pl-3 pr-3">ID</th>
            <th className="px-3 py-3">Description</th>
            <th className="hidden w-28 px-3 py-3 sm:table-cell">Test Type</th>
            <th className="w-28 py-3 pr-2 pl-3 text-right">Verdict</th>
          </tr>
        </thead>
        <tbody>
          {testCases.map((tc, idx) => (
            <tr
              key={tc.id ?? idx}
              onClick={() => onSelect?.(tc)}
              className={`cursor-pointer border-b border-outline-variant/60 align-top transition-colors hover:bg-surface-container/50 ${selectedId === tc.id ? "bg-surface-container/40" : ""}`}
            >
              <td className="whitespace-nowrap px-4 py-3 font-mono text-mono-sm font-semibold text-primary">
                {tc.id}
              </td>
              <td className="px-4 py-3 text-body-md text-on-surface">{tc.description}</td>
              <td className={`px-4 py-3 font-mono text-mono-sm capitalize ${typeStyles[tc.test_type] ?? "text-on-surface-variant"}`}>
                {tc.test_type}
              </td>
              <td className="px-4 py-3">
                <span className={`inline-block rounded-full border px-2.5 py-1 font-mono text-mono-sm ${verdictStyles[tc.verdict] ?? verdictStyles["Not Evaluated"]}`}>
                  {tc.verdict}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
