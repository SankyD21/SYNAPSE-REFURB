import type { BannerStatus } from "@/lib/types";

interface StatusBannerProps {
  status: BannerStatus;
  failCount: number;
  passCount: number;
}

export function StatusBanner({ status, failCount, passCount }: StatusBannerProps) {
  if (status === "fail") {
    return (
      <div className="flex items-center gap-4 rounded-md border border-fail/30 border-l-4 border-l-fail bg-fail-container/60 px-5 py-4">
        <span className="font-headline text-headline-md text-fail">FAIL</span>
        <p className="font-body text-body-md text-on-surface-variant">
          {failCount} test case{failCount === 1 ? "" : "s"} failed
        </p>
      </div>
    );
  }

  if (status === "pass") {
    return (
      <div className="flex items-center gap-4 rounded-md border border-pass/30 border-l-4 border-l-pass bg-pass-container/60 px-5 py-4">
        <span className="font-headline text-headline-md text-pass">PASS</span>
        <p className="font-body text-body-md text-on-surface-variant">
          All {passCount} evaluated test case{passCount === 1 ? "" : "s"} passed
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-md border border-on-surface-variant/30 border-l-4 border-l-on-surface-variant bg-neutral-container/60 px-5 py-4">
      <span className="font-headline text-headline-md text-on-surface">TEST PLAN ONLY</span>
      <p className="font-body text-body-md text-on-surface-variant">
        No implementation behavior was provided.
      </p>
    </div>
  );
}
