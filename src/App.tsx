import { useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Gauge,
  Loader2,
  RefreshCw,
  Sparkles,
  Thermometer,
  Timer,
  Download,
  X,
  Zap,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ResultsTable } from "@/components/ResultsTable";
import { NeuralCanvas } from "@/components/NeuralCanvas";
import { StatusBanner } from "@/components/StatusBanner";
import { exportCsv, generateTests } from "@/lib/api";
import type { BannerStatus, TestCase, Verdict } from "@/lib/types";

const presets = {
  brake: {
    req: "The AEB controller shall command full emergency deceleration (>= 0.85g) within 120ms when Time-To-Collision drops below 1.2s at vehicle speeds between 15km/h and 130km/h.",
    impl: "Emergency deceleration is commanded at 0.88g within 95ms when TTC < 1.2s for speeds >= 15km/h, but speed upper bound check is clamped at 120km/h.",
  },
  bms: {
    req: "The Battery Management System shall limit discharge current to 50% when maximum cell temperature exceeds 55°C and open main contactors within 200ms if temperature reaches 65°C.",
    impl: "Discharge current is derated to 50% above 55°C. Main contactors open within 180ms at 65°C threshold.",
  },
  engine: {
    req: "The ECM shall activate the primary cooling fan at 98°C coolant temperature, deactivate at 92°C hysteresis, and log DTC P0118 if sensor voltage exceeds 4.85V for > 500ms.",
    impl: "Cooling fan activates at 98°C and deactivates at 92°C. DTC P0118 is logged immediately when sensor voltage exceeds 4.85V without debounce timer.",
  },
  can: {
    req: "The telematics control unit shall transmit a heartbeat message (CAN ID 0x3A2) every 500ms ±50ms over CAN bus at 500kbps while ignition state is RUN.",
    impl: "The heartbeat frame 0x3A2 is transmitted every 600ms without jitter compensation, and transmission pauses only when ignition state transitions to OFF.",
  },
};

function Footer() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-container-low">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <span className="shrink-0 font-headline text-title-md text-on-surface">SYNAPSE AI</span>
          <span className="text-outline">/</span>
          <span className="font-body text-body-md text-on-surface-variant">Embedded Automotive Software Verification</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/" className="font-label text-label-sm text-on-surface-variant transition-colors hover:text-on-surface">Home</Link>
          <Link to="/generator" className="font-label text-label-sm text-on-surface-variant transition-colors hover:text-on-surface">Generator</Link>
        </div>
      </div>
    </footer>
  );
}

function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />
      <main className="neural-atmosphere neural-grid-bg relative flex flex-1 flex-col overflow-hidden">
        <NeuralCanvas nodeCount={44} opacityClass="opacity-90" />
        <section className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-6 px-4 pb-5 pt-5 sm:px-6 lg:px-10 lg:pb-6 lg:pt-7">
          <div className="enter-1 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/80 pb-3 font-mono text-mono-sm">
            <div className="flex flex-wrap items-center gap-3 text-on-surface-variant">
              <span className="uppercase tracking-widest text-primary">NEURAL INTELLIGENCE / 001</span>
              <span className="text-outline">/</span>
              <span className="uppercase tracking-widest">AUTOMOTIVE SOFTWARE SYSTEM</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-on-surface-variant">
              <span className="uppercase tracking-widest">SPECIFICATION PROCESSING</span>
              <span className="text-outline">/</span>
              <span className="uppercase tracking-widest text-secondary">VERIFICATION NETWORK</span>
            </div>
          </div>

          <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="enter-2 flex flex-col items-start gap-5 lg:col-span-5">
              <div className="flex items-center gap-2.5 font-mono text-mono-sm uppercase tracking-widest text-secondary">
                <span className="ecu-core-pulse h-2 w-2 rounded-full bg-secondary" />
                SYNAPSE // CYBERNETIC CORE
              </div>
              <h1 className="font-display text-display-xl-mobile uppercase tracking-tight text-on-surface md:text-display-xl">
                THINK BEYOND<br />
                <span className="bg-gradient-to-r from-secondary via-primary to-highlight bg-clip-text text-transparent">THE SPECIFICATION.</span>
              </h1>
              <p className="max-w-md font-body text-body-lg text-on-surface-variant">
                Transform ECU requirements into intelligent, structured and verifiable automotive software test scenarios.
              </p>
              <Link to="/generator" className="group inline-flex items-center justify-center gap-3 rounded bg-gradient-to-r from-secondary via-primary to-highlight px-7 py-4 font-label text-label-lg text-on-primary shadow-[0_0_32px_-6px_rgba(66,221,242,0.55)] transition-all hover:scale-[1.01] hover:shadow-[0_0_44px_-4px_rgba(137,120,255,0.7)]">
                ENTER THE SYNAPSE NETWORK <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="enter-3 relative lg:col-span-7">
              <div className="overflow-hidden rounded-md border border-outline/80 bg-surface-container-low/65 p-4 backdrop-blur-sm sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/70 pb-3 font-mono text-mono-sm">
                  <span className="uppercase tracking-wider text-primary">SYNAPSE NEURAL CORE // TOPOLOGY</span>
                  <span className="uppercase text-on-surface-variant">ILLUSTRATIVE ARCHITECTURE</span>
                </div>
                <svg viewBox="0 0 760 400" fill="none" className="h-auto w-full" role="img" aria-label="Synapse Neural Core connecting Specification Input, AI Test Generation, and Implementation Verification">
                  <circle cx="380" cy="200" r="154" stroke="#2A3648" strokeDasharray="4 8" />
                  <circle cx="380" cy="200" r="118" stroke="#8978FF" strokeOpacity=".45" strokeDasharray="12 6" />
                  <line x1="180" y1="200" x2="310" y2="200" stroke="#42DDF2" strokeOpacity=".65" />
                  <line x1="450" y1="200" x2="580" y2="200" stroke="#42D6A0" strokeOpacity=".65" />
                  <path d="M180 120C245 120 265 175 310 190M180 280C245 280 265 225 310 210M450 190C495 175 515 120 580 120M450 210C495 225 515 280 580 280" stroke="#42DDF2" strokeOpacity=".5" />
                  <g>
                    <rect x="20" y="96" width="160" height="208" rx="4" fill="#101722" stroke="#2A3648" />
                    <text x="34" y="122" fill="#42DDF2" fontFamily="Source Code Pro" fontSize="10">01 // INPUT</text>
                    <text x="34" y="144" fill="#F5F7FA" fontFamily="Inter" fontSize="12" fontWeight="600">Specification Input</text>
                    <path d="M42 232H62V214H84V232H108V214H130V232H158" stroke="#42DDF2" strokeWidth="1.5" />
                  </g>
                  <g>
                    <circle cx="380" cy="200" r="72" fill="#101722" stroke="#8978FF" strokeWidth="1.75" />
                    <polygon points="380,156 418,178 418,222 380,244 342,222 342,178" fill="#1D1938" stroke="#8978FF" />
                    <circle cx="380" cy="200" r="11" fill="#42DDF2" className="ecu-core-pulse" />
                    <text x="380" y="138" textAnchor="middle" fill="#C8BFFF" fontFamily="Source Code Pro" fontSize="10">02 // AI TEST GENERATION</text>
                  </g>
                  <g>
                    <rect x="580" y="96" width="160" height="208" rx="4" fill="#101722" stroke="#2A3648" />
                    <text x="594" y="122" fill="#42D6A0" fontFamily="Source Code Pro" fontSize="10">03 // VERIFY</text>
                    <text x="594" y="144" fill="#F5F7FA" fontFamily="Inter" fontSize="12" fontWeight="600">Implementation Check</text>
                    <rect x="594" y="202" width="132" height="22" rx="3" fill="#0D2B24" />
                    <text x="602" y="217" fill="#42D6A0" fontFamily="Source Code Pro" fontSize="10">PASS // VERIFIED</text>
                    <rect x="594" y="230" width="132" height="22" rx="3" fill="#30141E" />
                    <text x="602" y="245" fill="#FF667A" fontFamily="Source Code Pro" fontSize="10">FAIL // MISMATCH</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <section aria-label="Verification Pipeline" className="border-t border-outline-variant/80 pt-4">
            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-3 md:gap-0">
              {[
                ["01 // UNDERSTAND", "Specification Input", "ECU software requirements enter the system.", "text-primary"],
                ["02 // GENERATE", "AI Test Generation", "The intelligence engine analyzes requirements and generates structured test scenarios.", "text-secondary"],
                ["03 // VERIFY", "Implementation Verification", "Generated test cases are compared against supplied implementation behavior.", "text-pass"],
              ].map(([step, title, text, color], index) => (
                <div key={step} className={`flex flex-col gap-1 ${index === 1 ? "md:px-4" : index === 2 ? "md:pl-8" : "md:pr-8"}`}>
                  <span className={`font-mono text-mono-sm uppercase tracking-wider ${color}`}>{step}</span>
                  <h2 className="font-title text-title-md text-on-surface">{title}</h2>
                  <p className="font-body text-body-md text-on-surface-variant">{text}</p>
                </div>
              ))}
            </div>
          </section>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function computeBanner(cases: TestCase[]): { status: BannerStatus; failCount: number; passCount: number } {
  const failCount = cases.filter((c) => c.verdict === "FAIL").length;
  const passCount = cases.filter((c) => c.verdict === "PASS").length;
  const evaluatedCount = cases.filter((c) => c.verdict !== "Not Evaluated").length;
  if (failCount > 0) return { status: "fail", failCount, passCount };
  if (evaluatedCount > 0 && evaluatedCount === passCount) return { status: "pass", failCount, passCount };
  return { status: "test-only", failCount, passCount };
}

function GeneratorPage() {
  const navigate = useNavigate();
  const [spec, setSpec] = useState("");
  const [implementation, setImplementation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!spec.trim()) {
      setError("Enter an ECU requirement or select a sample scenario below to begin.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const cases = await generateTests(spec, implementation);
      sessionStorage.setItem("synapse-results", JSON.stringify(cases));
      navigate("/results", { state: { testCases: cases } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (key: keyof typeof presets) => {
    const preset = presets[key];
    setSpec(preset.req);
    setImplementation(preset.impl);
    setActivePreset(key);
    setError(null);
  };


  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />
      <main className="neural-atmosphere neural-grid-bg relative flex-1 overflow-hidden">
        <NeuralCanvas nodeCount={38} opacityClass="opacity-85" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-10">
        <div className="enter-1 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-mono-sm uppercase tracking-widest text-primary">ENGINEERING WORKSPACE</span>
            <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">What are we verifying today?</h1>
            <p className="max-w-2xl font-body text-body-lg text-on-surface-variant">
              Define your ECU requirement and optionally provide implementation behavior to generate structured verification scenarios.
            </p>
          </div>
          <div className="flex items-center gap-2.5 self-start font-mono text-mono-sm text-pass md:self-auto">
            <span className="h-2 w-2 rounded-full bg-pass" /> AI ENGINE READY
          </div>
        </div>

        {error && (
          <div role="alert" className="flex flex-col justify-between gap-4 rounded-r-sm border-l-2 border-fail bg-fail-container/60 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-fail" />
              <div>
                <p className="font-title text-title-md text-on-surface">Verification Error</p>
                <p className="font-body text-body-md text-on-surface-variant">{error}</p>
              </div>
            </div>
            <button type="button" onClick={() => applyPreset("can")} className="self-start rounded bg-surface-container px-3.5 py-1.5 font-label text-label-sm text-on-surface hover:text-primary sm:self-center">
              Load CAN Bus Heartbeat
            </button>
          </div>
        )}

        <section aria-label="Sample Requirement Selector" className="enter-2 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">SAMPLE ECU SCENARIOS</span>
            <span className="hidden font-mono text-mono-sm text-on-surface-variant sm:inline">Click a tile to populate editors</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {([
              ["brake", Gauge, "Brake Deceleration", "AEB emergency braking & TTC bounds"],
              ["bms", BatteryCharging, "BMS Thermal Management", "Cell derating & contactor trip"],
              ["engine", Thermometer, "Engine Temperature", "Cooling fan hysteresis & DTC log"],
              ["can", Cpu, "CAN Bus Heartbeat", "Cyclic 500ms frame & jitter timing"],
            ] as const).map(([key, Icon, title, subtitle]) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`group flex items-start gap-3.5 rounded-md p-4 text-left transition-all duration-state-change ${
                  activePreset === key
                    ? "-translate-y-0.5 border border-primary bg-primary-container/25"
                    : "border border-outline-variant bg-surface-container-low/90 backdrop-blur-md hover:-translate-y-0.5 hover:border-primary/60"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-outline-variant bg-surface-container text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-on-surface">{title}</span>
                  <span className="font-body text-body-md text-on-surface-variant">{subtitle}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Specification Editors" className="enter-2 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-pane-cyan flex flex-col overflow-hidden rounded-md shadow-lg">
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container/50 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <h2 className="font-title text-title-md text-on-surface">Requirement / Specification</h2>
                <span className="rounded-sm bg-primary-container px-2 py-0.5 font-mono text-mono-sm text-on-primary-container">REQUIRED</span>
              </div>
              <button type="button" onClick={() => setSpec("")} className="inline-flex items-center gap-1 rounded-sm px-2 py-1 font-mono text-mono-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface">
                <X className="h-[15px] w-[15px]" /> Clear
              </button>
            </div>
            <div className="flex flex-1 min-h-[250px]">
              <div aria-hidden="true" className="w-12 shrink-0 whitespace-pre-line select-none border-r border-outline-variant/50 bg-surface/40 px-3.5 py-4 text-right font-mono text-mono-md leading-relaxed text-on-surface-variant/65">
                {Array.from({ length: Math.max(3, spec.split("\n").length) }, (_, index) => String(index + 1).padStart(2, "0")).join("\n")}
              </div>
              <label htmlFor="reqTextarea" className="sr-only">Requirement Specification</label>
              <textarea
              id="reqTextarea"
              rows={9}
              value={spec}
              onChange={(event) => { setSpec(event.target.value); setActivePreset(null); }}
              placeholder="The telematics control unit shall transmit a heartbeat message (CAN ID 0x3A2) every 500ms ±50ms over CAN bus at 500kbps..."
              className="editor-scroll min-h-[250px] w-full flex-1 resize-y border-0 bg-transparent px-4 py-4 font-mono text-mono-md leading-relaxed text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0"
              />
            </div>
            <div className="flex items-center justify-between border-t border-outline-variant/70 bg-surface/30 px-5 py-2.5 font-mono text-mono-sm text-on-surface-variant">
              <span>SPEC.ECU</span><span className="tabular-nums">{spec.length} chars</span>
            </div>
          </div>

          <div className="glass-pane-violet flex flex-col overflow-hidden rounded-md">
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container/30 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                <h2 className="font-title text-title-md text-on-surface">Implementation Behavior</h2>
                <span className="rounded-sm bg-secondary-container px-2 py-0.5 font-mono text-mono-sm text-on-secondary-container">OPTIONAL</span>
              </div>
              <button type="button" onClick={() => setImplementation("")} className="inline-flex items-center gap-1 rounded-sm px-2 py-1 font-mono text-mono-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface">
                <X className="h-[15px] w-[15px]" /> Clear
              </button>
            </div>
            <div className="flex flex-1 min-h-[250px]">
              <div aria-hidden="true" className="w-12 shrink-0 whitespace-pre-line select-none border-r border-outline-variant/50 bg-surface/30 px-3.5 py-4 text-right font-mono text-mono-md leading-relaxed text-on-surface-variant/60">
                {Array.from({ length: Math.max(3, implementation.split("\n").length) }, (_, index) => String(index + 1).padStart(2, "0")).join("\n")}
              </div>
              <label htmlFor="implTextarea" className="sr-only">Implementation Behavior</label>
              <textarea
              id="implTextarea"
              rows={9}
              value={implementation}
              onChange={(event) => setImplementation(event.target.value)}
              placeholder="The heartbeat frame 0x3A2 is transmitted every 600ms without jitter compensation..."
              className="editor-scroll min-h-[250px] w-full flex-1 resize-y border-0 bg-transparent px-4 py-4 font-mono text-mono-md leading-relaxed text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0"
              />
            </div>
            <div className="flex items-center justify-between border-t border-outline-variant/70 bg-surface/20 px-5 py-2.5 font-mono text-mono-sm text-on-surface-variant">
              <span>IMPL.TRACE</span><span className="tabular-nums">{implementation.length} chars</span>
            </div>
          </div>
        </section>

        <section aria-label="Generate and Verify" className="enter-3 flex flex-col justify-between gap-4 rounded-md border border-outline-variant bg-surface-container-low/90 px-6 py-5 backdrop-blur-md sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-lg text-on-surface">Ready to generate?</h2>
            <p className="font-body text-body-md text-on-surface-variant">Your requirement will be analyzed and converted into structured test scenarios.</p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded bg-gradient-to-r from-secondary via-primary to-highlight px-7 py-3.5 font-label text-label-lg text-on-primary shadow-[0_0_24px_-4px_rgba(66,221,242,0.5)] transition-all hover:shadow-[0_0_32px_-2px_rgba(137,120,255,0.65)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            <span>{loading ? "Generating..." : "Generate & Verify"}</span>
          </button>
        </section>

        {loading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/95 px-6 backdrop-blur-md" aria-live="polite">
            <div className="flex w-full max-w-xl flex-col gap-8">
              <div>
                <span className="font-mono text-mono-sm uppercase tracking-widest text-primary">SYNAPSE ENGINE</span>
                <h2 className="mt-2 font-display text-headline-lg text-on-surface">Synthesizing Verification Suite</h2>
              </div>
              <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
                {["Analyzing Requirements", "Generating Test Cases", "Verifying Implementation", "Preparing Results"].map((step, index) => (
                  <div key={step} className={`flex items-center justify-between py-4 ${index === 0 ? "stage-running" : ""}`}>
                    <span className="font-mono text-mono-md text-on-surface-variant">{step}</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${index === 0 ? "bg-primary" : "bg-outline"}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        </div>
      </main>
      <Footer />
    </div>
  );
}

function ResultsPage() {
  const location = useLocation();
  const [verdictFilter, setVerdictFilter] = useState<"All" | Verdict>("All");
  const [typeFilter, setTypeFilter] = useState<"All" | TestCase["test_type"]>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const testCases = useMemo(() => {
    const navigationCases = (location.state as { testCases?: TestCase[] } | null)?.testCases;
    if (Array.isArray(navigationCases)) return navigationCases;
    try {
      const saved = sessionStorage.getItem("synapse-results");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed as TestCase[] : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const counts = useMemo(() => {
    if (!testCases) return null;
    return {
      total: testCases.length,
      pass: testCases.filter((item) => item.verdict === "PASS").length,
      fail: testCases.filter((item) => item.verdict === "FAIL").length,
      notEvaluated: testCases.filter((item) => item.verdict === "Not Evaluated").length,
    };
  }, [testCases]);

  const filteredCases = useMemo(() => {
    if (!testCases) return [];
    return testCases.filter((item) =>
      (verdictFilter === "All" || item.verdict === verdictFilter) &&
      (typeFilter === "All" || item.test_type === typeFilter)
    );
  }, [testCases, verdictFilter, typeFilter]);

  const banner = testCases ? computeBanner(testCases) : null;
  const activeSelectedId = selectedId ?? filteredCases[0]?.id ?? null;
  const selected = filteredCases.find((item) => item.id === activeSelectedId) ?? filteredCases[0];

  if (!testCases || !counts || !banner) {
    return <Navigate to="/generator" replace />;
  }

  const passPercent = counts.total ? Math.round((counts.pass / counts.total) * 100) : 0;
  const failPercent = counts.total ? Math.round((counts.fail / counts.total) * 100) : 0;
  const notEvalPercent = counts.total ? Math.round((counts.notEvaluated / counts.total) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-[1440px] border-b border-outline-variant px-4 py-6 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-primary">VERIFICATION OUTPUT</span>
              <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Verification Report</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/generator" className="inline-flex items-center gap-2 rounded border border-outline px-4 py-2 font-label text-label-lg text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface">
                Back to Generator
              </Link>
              <button type="button" onClick={() => exportCsv(testCases)} className="inline-flex items-center justify-center gap-2 rounded bg-gradient-to-r from-primary to-highlight px-4 py-2 font-label text-label-lg text-on-primary">
                <Download className="h-[18px] w-[18px]" /> Export CSV
              </button>
            </div>
          </div>
        </section>

        <section aria-label="Overall Verification Status" className={`w-full border-b border-outline-variant ${banner.status === "fail" ? "status-atmosphere-fail" : banner.status === "pass" ? "status-atmosphere-pass" : "status-atmosphere-neutral"}`}>
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-10">
            <div className="lg:col-span-6">
              <StatusBanner status={banner.status} failCount={banner.failCount} passCount={banner.passCount} />
            </div>
            <div className="flex flex-col gap-3 lg:col-span-6 lg:border-l lg:border-outline-variant lg:pl-8">
              <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums text-on-surface-variant">
                <span className="uppercase tracking-wider">TEST DISTRIBUTION</span>
                <span>{counts.total} Total Scenarios</span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-container">
                <div className="h-full bg-pass transition-all" style={{ width: `${passPercent}%` }} />
                <div className="h-full bg-fail transition-all" style={{ width: `${failPercent}%` }} />
                <div className="h-full bg-on-surface-variant/40 transition-all" style={{ width: `${notEvalPercent}%` }} />
              </div>
              <div className="flex flex-wrap gap-6 font-mono text-mono-sm tabular-nums">
                <span className="text-on-surface-variant">Passed: <strong className="text-pass">{passPercent}% ({counts.pass})</strong></span>
                <span className="text-on-surface-variant">Failed: <strong className="text-fail">{failPercent}% ({counts.fail})</strong></span>
                <span className="text-on-surface-variant">Not Evaluated: <strong className="text-on-surface-variant">{notEvalPercent}% ({counts.notEvaluated})</strong></span>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Verification Metrics" className="w-full border-b border-outline-variant bg-surface-container-low">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-6 px-4 py-5 sm:grid-cols-4 sm:px-6 lg:px-10">
            {[
              ["Total Test Cases", counts.total, "border-outline", "text-on-surface"],
              ["Passed", counts.pass, "border-pass", "text-pass"],
              ["Failed", counts.fail, "border-fail", "text-fail"],
              ["Not Evaluated", counts.notEvaluated, "border-on-surface-variant/50", "text-on-surface-variant"],
            ].map(([label, value, border, color]) => (
              <div key={String(label)} className={`flex items-center justify-between border-l-2 ${border} pl-4 sm:justify-start sm:gap-4`}>
                <span className={`font-mono text-mono-sm uppercase ${String(label) === "Passed" ? "text-pass" : String(label) === "Failed" ? "text-fail" : "text-on-surface-variant"}`}>{label}</span>
                <span className={`font-headline text-headline-lg-mobile tabular-nums md:text-headline-lg ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Test Case Explorer" className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Test Case Explorer</h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">Inspect generated scenarios, expected outcomes and implementation reasoning.</p>
            </div>
            <span className="font-mono text-mono-sm tabular-nums text-on-surface-variant">Showing {filteredCases.length} of {counts.total} scenarios</span>
          </div>

          <div className="flex flex-col justify-between gap-3 border-y border-outline-variant py-3 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-2 font-mono text-mono-sm uppercase text-on-surface-variant">VERDICT:</span>
              {(["All", "PASS", "FAIL", "Not Evaluated"] as const).map((filter) => (
                <button key={filter} type="button" onClick={() => setVerdictFilter(filter)} className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${verdictFilter === filter ? "bg-primary-container text-on-primary-container" : "bg-surface-container-low text-on-surface-variant hover:text-on-surface"}`}>
                  {filter === "All" ? "All" : filter === "PASS" ? "Passed" : filter === "FAIL" ? "Failed" : "Not Evaluated"}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-2 font-mono text-mono-sm uppercase text-on-surface-variant">CATEGORY:</span>
              {(["All", "functional", "boundary", "failure", "timing"] as const).map((filter) => (
                <button key={filter} type="button" onClick={() => setTypeFilter(filter)} className={`rounded-sm px-3 py-1 font-label text-label-sm transition-colors ${typeFilter === filter ? "bg-surface-container text-on-surface" : "text-on-surface-variant hover:text-primary"}`}>
                  {filter === "All" ? "All Types" : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ResultsTable testCases={filteredCases} selectedId={activeSelectedId ?? undefined} onSelect={(item) => setSelectedId(item.id)} />
            </div>
            {selected ? (
              <aside aria-label="Test Case Inspector" className="hidden flex-col gap-5 rounded-md border border-outline-variant bg-surface-container-low p-6 lg:col-span-5 lg:flex lg:sticky lg:top-20">
                <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Test Case ID</span>
                    <span className="font-mono text-title-md text-primary">{selected.id}</span>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 font-mono text-mono-sm ${selected.verdict === "PASS" ? "bg-pass-container text-on-pass-container" : selected.verdict === "FAIL" ? "bg-fail-container text-on-fail-container" : "bg-neutral-container text-on-neutral-container"}`}>{selected.verdict}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Description</span>
                  <p className="font-body text-body-lg text-on-surface">{selected.description}</p>
                </div>
                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5 rounded-sm border border-outline-variant bg-surface/60 p-3.5">
                    <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Input Conditions</span>
                    <p className="font-mono text-mono-sm text-on-surface">{selected.input_conditions}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-sm border border-outline-variant bg-surface/60 p-3.5">
                    <span className="font-mono text-mono-sm uppercase text-on-surface-variant">Expected Result</span>
                    <p className="font-body text-body-md text-on-surface">{selected.expected_result}</p>
                  </div>
                </div>
                <div className={`flex flex-col gap-2 ${selected.verdict === "FAIL" ? "rounded-sm border-l-2 border-fail bg-surface-container p-4" : "border-t border-outline-variant pt-4"}`}>
                  <span className={`font-mono text-mono-sm uppercase ${selected.verdict === "FAIL" ? "text-fail" : "text-primary"}`}>AI Reasoning</span>
                  <p className="font-body text-body-md leading-relaxed text-on-surface">{selected.reasoning}</p>
                </div>
              </aside>
            ) : (
              <aside className="hidden rounded-md border border-outline-variant bg-surface-container-low p-6 lg:col-span-5 lg:flex">No test case selected.</aside>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/generator" element={<GeneratorPage />} />
      <Route path="/results" element={<ResultsPage />} />
    </Routes>
  );
}

export default App;
