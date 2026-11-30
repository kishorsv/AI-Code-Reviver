import React, { useState } from "react";
import {
  ArrowRight,
  Search,
  Code2,
  Check,
  Terminal,
  Shield,
  Users,
  FileCheck,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "../data/sampleProjects";
import heroEngineersImg from "../assets/images/hero_real_engineers_studio_1796057484707.jpg";
import realCodeReviewImg from "../assets/images/feature_real_code_review_1796057485537.jpg";
import realDatacenterImg from "../assets/images/feature_real_server_datacenter_1796057486665.jpg";
import realTeamWhiteboardImg from "../assets/images/feature_real_team_whiteboard_1796057489463.jpg";

interface MarketingPageProps {
  onStartAnalyzing: () => void;
  onExploreDemo: () => void;
  onNavigate: (view: string) => void;
  onOpenSearch: () => void;
}

const PREVIEW_FILES = [
  {
    id: "payment",
    label: "src/payment.ts",
    project: "payment-service",
    language: "TypeScript",
    issueSummary:
      "SQL interpolation on line 46 · Hardcoded Stripe key on line 26 · O(N²) lookup on line 60",
    beforeCode: `const customerQuery = \`SELECT * FROM customers WHERE id = '\${customerId}'\`;
const customer = await db.query(customerQuery);

const matchedAudits = recentTransactions.map((tx) => {
  const matchedUser = allUsers.find((u) => u.id == tx.userId);
  return { ...tx, userEmail: matchedUser?.email ?? 'unknown' };
});`,
    afterCode: `const customer = await db.query(
  'SELECT * FROM customers WHERE id = $1',
  [customerId]
);

const userEmailById = new Map(allUsers.map((u) => [u.id, u.email]));
const matchedAudits = recentTransactions.map((tx) => ({
  ...tx,
  userEmail: userEmailById.get(tx.userId) ?? 'unknown',
}));`,
    gain: "Eliminates CWE-89 injection and reduces audit reconciliation from O(N²) to O(N).",
  },
  {
    id: "auth",
    label: "gateway/auth.py",
    project: "auth-gateway-api",
    language: "Python",
    issueSummary:
      "Weak MD5 hash on line 9 · Static salt on line 5 · SQL concatenation on line 16",
    beforeCode: `SALT = "static_insecure_salt"

def hash_password(password: str) -> str:
    hasher = hashlib.md5()
    hasher.update((password + SALT).encode('utf-8'))
    return hasher.hexdigest()`,
    afterCode: `import bcrypt

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')`,
    gain: "Replaces cracked MD5 digest with adaptive salted bcrypt hashing (CWE-327 resolved).",
  },
];

const TEAM_STORIES = [
  {
    quote:
      "Before moving to AI Code Reviver, our checkout audit took three days across four tools. Now every engineer catches SQL injection risks, runs coverage checks in the gutter, and applies verified diffs in under ten minutes.",
    author: "Hannah Lindholm",
    role: "Staff Payments Engineer, NordPay Systems",
    outcome: "68% faster security triage over 6 months",
  },
  {
    quote:
      "Having live collaborators, architecture dependency maps, and automated Vitest generation inside one dark editorial workspace cut our post-release defect rate in half during our TypeScript migration.",
    author: "Marcus Delgado",
    role: "Principal Architect, Veridian Cloud",
    outcome: "52% fewer production regressions per quarter",
  },
];

export const MarketingPage: React.FC<MarketingPageProps> = ({
  onStartAnalyzing,
  onExploreDemo,
  onNavigate,
  onOpenSearch,
}) => {
  const [selectedPreviewId, setSelectedPreviewId] = useState<string>("payment");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [reviewImgFailed, setReviewImgFailed] = useState(false);
  const [datacenterImgFailed, setDatacenterImgFailed] = useState(false);
  const [teamImgFailed, setTeamImgFailed] = useState(false);
  const [selectedPricingCycle, setSelectedPricingCycle] = useState<"monthly" | "annual">(
    "annual"
  );

  const activePreview =
    PREVIEW_FILES.find((f) => f.id === selectedPreviewId) || PREVIEW_FILES[0];

  return (
    <div className="w-full bg-[#0B0E11] text-[#F3F6F9]">
      {/* ----------------------------------------------------
          1. HERO SECTION — REAL-WORLD DOCUMENTARY EDITORIAL
      ---------------------------------------------------- */}
      <section className="bg-[#0B0E11] border-b border-[#242C35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Proposition Column */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#34D399] tracking-wide mb-4">
                Static Analysis · Security Auditing · Live Coverage
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold tracking-tight text-[#F3F6F9] leading-[1.07] mb-6">
                Ship cleaner, safer code with real engineering clarity.
              </h1>

              <p className="text-base text-[#B4C0CC] leading-relaxed mb-8 max-w-xl">
                Inspect multi-file repositories for OWASP vulnerabilities, quadratic bottlenecks, and uncovered branches—then apply verified refactors and unit tests together in one dark-studio workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartAnalyzing}
                  className="px-6 py-3 rounded-lg font-semibold text-sm bg-[#10B981] hover:bg-[#34D399] text-[#04150E] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                >
                  Open Code Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="px-5 py-3 rounded-lg font-semibold text-sm bg-[#13171C] hover:bg-[#1A2026] text-[#F3F6F9] border border-[#242C35] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  View Health Dashboard
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#1E252D] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#7D8B99]">
                <span>17+ languages supported</span>
                <span aria-hidden="true">·</span>
                <span>Live test coverage gutter</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="text-[#34D399] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Try global code search (⌘K)
                </button>
              </div>
            </div>

            {/* Right Dominant 16:9 Real-Life Studio Photograph */}
            <div className="lg:col-span-7 flex">
              <div className="relative w-full min-h-[320px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-[#242C35] bg-[#13171C]">
                {!heroImgFailed ? (
                  <img
                    src={heroEngineersImg}
                    alt="Two software engineers collaborating over live code monitors at a dark walnut desk in an architectural glass studio at dusk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#13171C] via-[#192026] to-[#0B0E11]">
                    <Code2 className="w-12 h-12 text-[#34D399] mb-3" />
                    <p className="font-display text-lg font-bold text-[#F3F6F9]">
                      AI Code Reviver Engineering Studio
                    </p>
                    <p className="text-xs text-[#B4C0CC] mt-1">
                      Collaborative code analysis, security auditing, and live coverage workspace
                    </p>
                  </div>
                )}

                {/* Measured scrim caption at bottom */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06080A]/92 via-[#06080A]/55 to-transparent p-6 pt-20 text-white">
                  <p className="text-xs font-mono text-[#34D399]">
                    payment-service / src/payment.ts · 3 critical vulnerabilities patched
                  </p>
                  <p className="text-sm font-medium text-[#F3F6F9] mt-1 max-w-xl">
                    Built for real engineering teams reviewing production code together—with live presence, editor coverage bars, and instant cross-repo search.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column quantified metrics strip below hero split */}
          <div className="mt-12 pt-10 border-t border-[#242C35] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display text-3xl font-bold text-[#F3F6F9] tabular-nums">
                17+
              </div>
              <div className="text-sm font-medium text-[#F3F6F9] mt-1">
                Languages parsed
              </div>
              <div className="text-xs text-[#7D8B99] mt-0.5">
                TypeScript, Python, Go, Rust, Java, SQL, and more
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#F3F6F9] tabular-nums">
                9 presets
              </div>
              <div className="text-sm font-medium text-[#F3F6F9] mt-1">
                Automated refactorings
              </div>
              <div className="text-xs text-[#7D8B99] mt-0.5">
                From O(1) map indexing to clean architecture extraction
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#34D399] tabular-nums">
                OWASP Top 10
              </div>
              <div className="text-sm font-medium text-[#F3F6F9] mt-1">
                Built-in security audit
              </div>
              <div className="text-xs text-[#7D8B99] mt-0.5">
                CWE-89 injection, credential leaks, weak cryptography
              </div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#F3F6F9] tabular-nums">
                &lt; 2s
              </div>
              <div className="text-sm font-medium text-[#F3F6F9] mt-1">
                Global codebase search
              </div>
              <div className="text-xs text-[#7D8B99] mt-0.5">
                Jump to exact file, line, and column across all projects
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          2. REAL ENGINEERING CAPABILITIES — PHOTO EDITORIAL BENTO
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-28 bg-[#0E1216] border-b border-[#242C35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-medium text-[#34D399] mb-3">
              Engineering Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F6F9] mb-4">
              Every stage of code review and remediation in one environment.
            </h2>
            <p className="text-base text-[#B4C0CC] leading-relaxed">
              Move straight from static vulnerability detection and line-by-line test coverage into clean, review-ready diffs without switching tools.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Real Photograph Card 1 (7 cols) */}
            <div className="lg:col-span-7 bg-[#13171C] border border-[#242C35] rounded-2xl overflow-hidden flex flex-col">
              <div className="p-7 pb-5">
                <p className="text-xs font-mono text-[#34D399] mb-2">
                  01. Live Coverage & Deep Code Review
                </p>
                <h3 className="font-display text-2xl font-bold text-[#F3F6F9] mb-2">
                  Spot uncovered branches and logical defects right in the editor gutter
                </h3>
                <p className="text-sm text-[#B4C0CC] leading-relaxed max-w-xl">
                  See green, amber, and crimson coverage bars beside every executable statement, step directly to untested lines, and synthesize Vitest or Pytest suites in one click.
                </p>
              </div>
              <div className="mt-auto px-7 pb-7">
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#242C35] bg-[#1A2026]">
                  {!reviewImgFailed ? (
                    <img
                      src={realCodeReviewImg}
                      alt="Senior software engineer inspecting source code on a dark-mode display at a walnut workstation beside courtyard greenery"
                      referrerPolicy="no-referrer"
                      onError={() => setReviewImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#7D8B99] text-sm">
                      Interactive Code Review Workspace
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Marquee Real Photograph Card 2 (5 cols) */}
            <div className="lg:col-span-5 bg-[#13171C] border border-[#242C35] rounded-2xl overflow-hidden flex flex-col">
              <div className="p-7 pb-5">
                <p className="text-xs font-mono text-[#34D399] mb-2">
                  02. Infrastructure & Security Hardening
                </p>
                <h3 className="font-display text-2xl font-bold text-[#F3F6F9] mb-2">
                  Zero-retention OWASP scanning for production infrastructure
                </h3>
                <p className="text-sm text-[#B4C0CC] leading-relaxed">
                  Audit service boundaries, detect leaked API secrets and SQL injection paths, and enforce enterprise policies across every commit.
                </p>
              </div>
              <div className="mt-auto px-7 pb-7">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#242C35] bg-[#1A2026]">
                  {!datacenterImgFailed ? (
                    <img
                      src={realDatacenterImg}
                      alt="Enterprise data center corridor with matte black steel server racks, glass doors, and subtle emerald status LEDs"
                      referrerPolicy="no-referrer"
                      onError={() => setDatacenterImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#7D8B99] text-sm">
                      Zero-Retention Enterprise Infrastructure
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Secondary Capability Row (clean typographic cards) */}
            <div className="lg:col-span-4 bg-[#13171C] border border-[#242C35] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#7D8B99] mb-2">
                  03. Automated Test Suites
                </p>
                <h3 className="font-display text-lg font-bold text-[#F3F6F9] mb-2">
                  Generate unit & edge-case coverage
                </h3>
                <p className="text-sm text-[#B4C0CC] leading-relaxed">
                  Synthesize Vitest, Jest, or Pytest suites covering null inputs, authentication boundaries, and regressions—and watch file coverage rise immediately when you run them.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="mt-6 text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Open test workspace <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-4 bg-[#13171C] border border-[#242C35] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#7D8B99] mb-2">
                  04. Global Code Search
                </p>
                <h3 className="font-display text-lg font-bold text-[#F3F6F9] mb-2">
                  Search snippets across every project
                </h3>
                <p className="text-sm text-[#B4C0CC] leading-relaxed">
                  Press ⌘K anywhere to run case-sensitive or regex search across all active repositories, preview surrounding context lines, and jump straight to the exact editor line.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSearch}
                className="mt-6 text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Open global search <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-4 bg-[#13171C] border border-[#242C35] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#7D8B99] mb-2">
                  05. Developer REST API
                </p>
                <h3 className="font-display text-lg font-bold text-[#F3F6F9] mb-2">
                  Automate checks inside CI/CD pipelines
                </h3>
                <p className="text-sm text-[#B4C0CC] leading-relaxed">
                  Invoke analysis, security scanning, and automated refactoring programmatically through typed JSON endpoints and interactive sandbox requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("api")}
                className="mt-6 text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] inline-flex items-center gap-1.5 cursor-pointer self-start"
              >
                Explore API sandbox <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          3. INTERACTIVE BEFORE / AFTER CODE PROOF SECTION
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-24 bg-[#0B0E11] border-b border-[#242C35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#34D399] mb-3">
                Concrete Remediation Proof
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F6F9]">
                See how vulnerable legacy code becomes production-ready.
              </h2>
            </div>

            {/* Interactive File Segmented Control */}
            <div className="inline-flex items-center p-1 bg-[#13171C] rounded-lg border border-[#242C35] self-start">
              {PREVIEW_FILES.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedPreviewId(file.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedPreviewId === file.id
                      ? "bg-[#1A2026] text-[#34D399] font-semibold border border-[#313B47]"
                      : "text-[#7D8B99] hover:text-[#F3F6F9] border border-transparent"
                  }`}
                >
                  {file.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#242C35] rounded-2xl overflow-hidden bg-[#13171C]">
            {/* File Metadata Bar */}
            <div className="px-6 py-4 bg-[#161B21] border-b border-[#242C35] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 font-mono text-[#F3F6F9] font-medium">
                <Terminal className="w-4 h-4 text-[#34D399]" />
                <span>
                  {activePreview.project} / {activePreview.label}
                </span>
                <span className="text-[#4B5866]">·</span>
                <span className="text-[#7D8B99]">{activePreview.language}</span>
              </div>
              <div className="text-[#F87171] font-medium">
                {activePreview.issueSummary}
              </div>
            </div>

            {/* Side-by-side Code Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#242C35]">
              <div className="p-6 bg-[#13171C]">
                <div className="text-xs font-semibold text-[#F87171] mb-3">
                  Before — Flagged Source
                </div>
                <pre className="font-mono text-xs text-[#E2E8F0] leading-relaxed overflow-x-auto bg-[#EF4444]/[0.07] border border-[#EF4444]/25 rounded-xl p-4">
                  {activePreview.beforeCode}
                </pre>
              </div>
              <div className="p-6 bg-[#13171C]">
                <div className="text-xs font-semibold text-[#4ADE80] mb-3">
                  After — Revived Output
                </div>
                <pre className="font-mono text-xs text-[#F3F6F9] leading-relaxed overflow-x-auto bg-[#10B981]/[0.08] border border-[#10B981]/30 rounded-xl p-4">
                  {activePreview.afterCode}
                </pre>
              </div>
            </div>

            {/* Verified Outcome Strip */}
            <div className="px-6 py-4 bg-[#161B21] border-t border-[#242C35] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#B4C0CC] font-medium">
                Outcome: {activePreview.gain}
              </p>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#10B981] hover:bg-[#34D399] text-[#04150E] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                Inspect This File Live
              </button>
            </div>
          </div>

          {/* Supported Languages Quiet Strip */}
          <div className="mt-14 pt-10 border-t border-[#242C35]">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
              <h3 className="font-display text-lg font-bold text-[#F3F6F9]">
                Supported Languages
              </h3>
              <span className="text-xs text-[#7D8B99]">
                Multi-language AST and static security rule coverage
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-x-6 gap-y-3 text-xs">
              {SUPPORTED_LANGUAGES.slice(0, 12).map((lang) => (
                <div
                  key={lang.id}
                  className="flex items-center justify-between py-2 border-b border-[#1E252D]"
                >
                  <span className="font-medium text-[#F3F6F9]">{lang.name}</span>
                  <span className="font-mono text-[#7D8B99]">{lang.ext}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          4. REAL TEAM COLLABORATION & PROOF BANNER (NEW PHOTO SECTION)
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-24 bg-[#0E1216] border-b border-[#242C35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Candid Real Team Photograph */}
            <div className="lg:col-span-7 flex">
              <div className="relative w-full min-h-[280px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-[#242C35] bg-[#13171C]">
                {!teamImgFailed ? (
                  <img
                    src={realTeamWhiteboardImg}
                    alt="Three software architects reviewing an authentication service architecture diagram on a glass wall in a modern timber and concrete studio"
                    referrerPolicy="no-referrer"
                    onError={() => setTeamImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#7D8B99] text-sm">
                    Collaborative System Architecture Review
                  </div>
                )}
              </div>
            </div>

            {/* Right Story & Direct Feature Links */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-medium text-[#34D399] mb-3">
                  Built for Shared Engineering Reviews
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F6F9] mb-4">
                  Review architecture and live code health together.
                </h2>
                <p className="text-sm text-[#B4C0CC] leading-relaxed">
                  See who is inspecting which module in real time, follow teammates directly to their active file, and trace dependency bottlenecks before they reach production.
                </p>
              </div>

              <div className="divide-y divide-[#242C35] border-y border-[#242C35]">
                <button
                  type="button"
                  onClick={() => onNavigate("projects")}
                  className="w-full py-3.5 flex items-center justify-between text-left hover:text-[#34D399] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-[#34D399] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#F3F6F9] group-hover:text-[#34D399]">
                        Real-time Collaborator Presence
                      </div>
                      <div className="text-xs text-[#7D8B99]">
                        Track active reviewers across repositories and jump to their file
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7D8B99] group-hover:text-[#34D399] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("architecture")}
                  className="w-full py-3.5 flex items-center justify-between text-left hover:text-[#34D399] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 text-[#34D399] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#F3F6F9] group-hover:text-[#34D399]">
                        Service Topology & Risk Hotspots
                      </div>
                      <div className="text-xs text-[#7D8B99]">
                        Inspect latency and CWE vectors across frontend, gateway, and DB layers
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7D8B99] group-hover:text-[#34D399] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onStartAnalyzing}
                  className="w-full py-3.5 flex items-center justify-between text-left hover:text-[#34D399] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <FileCheck className="w-4 h-4 text-[#34D399] shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#F3F6F9] group-hover:text-[#34D399]">
                        Line-by-Line Gutter Coverage
                      </div>
                      <div className="text-xs text-[#7D8B99]">
                        Inspect covered vs. uncovered statements directly inside Monaco Editor
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#7D8B99] group-hover:text-[#34D399] shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Attributable Team Proof Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {TEAM_STORIES.map((story) => (
              <blockquote
                key={story.author}
                className="p-7 rounded-2xl bg-[#13171C] border border-[#242C35] flex flex-col justify-between gap-6"
              >
                <p className="text-sm text-[#D6DFE8] leading-relaxed">
                  “{story.quote}”
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t border-[#1E252D]">
                  <div>
                    <div className="text-sm font-semibold text-[#F3F6F9]">
                      {story.author}
                    </div>
                    <div className="text-xs text-[#7D8B99]">{story.role}</div>
                  </div>
                  <div className="text-xs font-mono text-[#34D399] tabular-nums">
                    {story.outcome}
                  </div>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          5. PRICING PLANS
      ---------------------------------------------------- */}
      <section className="py-20 lg:py-24 bg-[#0B0E11] border-b border-[#242C35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#34D399] mb-3">
                Transparent Plans
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F6F9]">
                Start free on personal codebases, scale across engineering orgs.
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-[#13171C] border border-[#242C35] self-start">
              <button
                type="button"
                onClick={() => setSelectedPricingCycle("monthly")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPricingCycle === "monthly"
                    ? "bg-[#1A2026] text-[#F3F6F9] border border-[#313B47]"
                    : "text-[#7D8B99] hover:text-[#F3F6F9] border border-transparent"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setSelectedPricingCycle("annual")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPricingCycle === "annual"
                    ? "bg-[#1A2026] text-[#34D399] border border-[#313B47]"
                    : "text-[#7D8B99] hover:text-[#F3F6F9] border border-transparent"
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Community */}
            <div className="p-8 rounded-2xl bg-[#13171C] border border-[#242C35] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#7D8B99] mb-2">
                  For individual developers
                </div>
                <h3 className="font-display text-xl font-bold text-[#F3F6F9] mb-3">
                  Community
                </h3>
                <div className="font-display text-4xl font-bold text-[#F3F6F9] tabular-nums mb-1">
                  $0
                </div>
                <p className="text-xs text-[#7D8B99] mb-6">
                  Free forever for personal repositories
                </p>
                <ul className="space-y-3 text-sm text-[#B4C0CC]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Up to 100 static & AI analyses per month</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Multi-file IDE workspace, coverage gutter & search</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>OWASP Top 10 rule scanner</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#1A2026] hover:bg-[#242C35] text-[#F3F6F9] border border-[#313B47] transition-colors cursor-pointer"
              >
                Start Free Workspace
              </button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-[#13171C] border border-[#10B981] flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#34D399] mb-2">
                  Most popular · For shipping engineers
                </div>
                <h3 className="font-display text-xl font-bold text-[#F3F6F9] mb-3">
                  Pro Engineer
                </h3>
                <div className="font-display text-4xl font-bold text-[#F3F6F9] tabular-nums mb-1">
                  {selectedPricingCycle === "annual" ? "$19" : "$24"}
                  <span className="text-sm font-sans font-normal text-[#7D8B99]">
                    {" "}
                    / month
                  </span>
                </div>
                <p className="text-xs text-[#7D8B99] mb-6">
                  Billed {selectedPricingCycle === "annual" ? "annually" : "monthly"}
                </p>
                <ul className="space-y-3 text-sm text-[#D6DFE8]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Unlimited repository analyses & refactors</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Automated unit & edge-case test generation</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Interactive architecture topology maps</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Programmatic REST API key access</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onStartAnalyzing}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#10B981] hover:bg-[#34D399] text-[#04150E] transition-colors cursor-pointer"
              >
                Launch Pro Workspace
              </button>
            </div>

            {/* Enterprise */}
            <div className="p-8 rounded-2xl bg-[#13171C] border border-[#242C35] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#7D8B99] mb-2">
                  For scaling organizations
                </div>
                <h3 className="font-display text-xl font-bold text-[#F3F6F9] mb-3">
                  Enterprise Team
                </h3>
                <div className="font-display text-4xl font-bold text-[#F3F6F9] tabular-nums mb-1">
                  {selectedPricingCycle === "annual" ? "$49" : "$59"}
                  <span className="text-sm font-sans font-normal text-[#7D8B99]">
                    {" "}
                    / seat / mo
                  </span>
                </div>
                <p className="text-xs text-[#7D8B99] mb-6">
                  Centralized policies and zero-retention compliance
                </p>
                <ul className="space-y-3 text-sm text-[#B4C0CC]">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Everything in Pro Engineer</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Historical delta audits & immutable logs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                    <span>Custom OWASP & enterprise rule profiles</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("api")}
                className="w-full mt-8 py-2.5 px-4 rounded-lg font-semibold text-sm bg-[#1A2026] hover:bg-[#242C35] text-[#F3F6F9] border border-[#313B47] transition-colors cursor-pointer"
              >
                Explore Developer API
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------
          6. QUIET EDITORIAL FOOTER
      ---------------------------------------------------- */}
      <footer className="bg-[#0B0E11] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-base font-bold text-[#F3F6F9]">
              AI Code Reviver
            </div>
            <p className="text-xs text-[#7D8B99] mt-1">
              Static analysis, security remediation, and refactoring workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#B4C0CC]">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => onNavigate("workspace")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => onNavigate("architecture")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => onNavigate("history")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => onNavigate("api")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Developer API
            </button>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="hover:text-[#34D399] cursor-pointer"
            >
              Settings
            </button>
          </div>

          <div className="text-xs text-[#7D8B99]">
            © {new Date().getFullYear()} AI Code Reviver
          </div>
        </div>
      </footer>
    </div>
  );
};
