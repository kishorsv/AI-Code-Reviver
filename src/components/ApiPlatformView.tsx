import React, { useState } from "react";
import {
  Terminal,
  Key,
  Copy,
  Check,
  Play,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";

export const ApiPlatformView: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>("analyze");
  const [apiKey, setApiKey] = useState<string>("acr_live_89f3a18e7c4490b21a0d8e23");
  const [isKeyVisible, setIsKeyVisible] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);

  const [customPayload, setCustomPayload] = useState<string>(
    JSON.stringify(
      {
        code: "function add(a, b) {\n  return a + b;\n}",
        language: "typescript",
        mode: "complete",
      },
      null,
      2
    )
  );
  const [apiResponse, setApiResponse] = useState<string>("");
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(false);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleRegenerateKey = () => {
    const newKey = `acr_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    setApiKey(newKey);
  };

  const executeApiCall = async () => {
    setIsLoadingApi(true);
    try {
      const endpointMap: Record<string, string> = {
        analyze: "/api/v1/analyze",
        refactor: "/api/v1/refactor",
        tests: "/api/v1/tests",
        security: "/api/v1/security",
      };

      const parsed = JSON.parse(customPayload);
      const res = await fetch(endpointMap[activeEndpoint] || "/api/v1/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      setApiResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setApiResponse(
        JSON.stringify({ error: err.message || "Failed to execute API call" }, null, 2)
      );
    } finally {
      setIsLoadingApi(false);
    }
  };

  const endpoints = [
    {
      id: "analyze",
      method: "POST",
      path: "/api/v1/analyze",
      description: "Trigger static and AI-powered code analysis.",
      exampleBody: {
        code: "function query(id) {\n  return db.query(`SELECT * FROM users WHERE id = ${id}`);\n}",
        language: "javascript",
        mode: "complete",
      },
    },
    {
      id: "refactor",
      method: "POST",
      path: "/api/v1/refactor",
      description: "Automated refactoring engine (simplify, optimize, modernize).",
      exampleBody: {
        code: "export function isEven(n: number) {\n  if (n % 2 == 0) return true; else return false;\n}",
        language: "typescript",
        action: "simplify",
      },
    },
    {
      id: "tests",
      method: "POST",
      path: "/api/v1/tests",
      description: "Generate structured unit and edge-case test suites.",
      exampleBody: {
        code: "function calculateTax(amount) { return amount * 0.08; }",
        language: "javascript",
        framework: "vitest",
      },
    },
    {
      id: "security",
      method: "POST",
      path: "/api/v1/security",
      description: "OWASP Top 10 security audit and vulnerability scanning.",
      exampleBody: {
        code: "const token = 'sk_live_989342894239842';",
        language: "typescript",
      },
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-6 border-b border-[#242C35]">
        <p className="text-xs font-medium text-[#34D399] mb-1">
          REST Endpoints · JSON over HTTPS
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F6F9] tracking-tight">
          Developer API & Integration Platform
        </h1>
        <p className="text-sm text-[#B4C0CC] mt-1">
          Programmatic REST endpoints for static analysis, security auditing, and automated refactoring in CI/CD.
        </p>
      </div>

      {/* API Key Box */}
      <div className="p-6 rounded-2xl bg-[#13171C] border border-[#242C35] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[#34D399]" />
            <h2 className="font-display text-base font-bold text-[#F3F6F9]">
              Live API Key
            </h2>
          </div>
          <button
            type="button"
            onClick={handleRegenerateKey}
            className="text-xs font-medium text-[#34D399] hover:underline cursor-pointer flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate Key
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full flex-1 flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#242C35] font-mono text-xs text-[#F3F6F9]">
            <span>{isKeyVisible ? apiKey : "acr_live_••••••••••••••••••••••••••••"}</span>
            <button
              type="button"
              onClick={() => setIsKeyVisible(!isKeyVisible)}
              className="text-[#7D8B99] hover:text-[#F3F6F9] ml-2 cursor-pointer"
              title={isKeyVisible ? "Hide key" : "Reveal key"}
            >
              {isKeyVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="button"
            onClick={handleCopyKey}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#04150E] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedKey ? "Copied" : "Copy Key"}
          </button>
        </div>
        <p className="text-xs text-[#7D8B99] font-mono">
          Header: <span className="text-[#F3F6F9] font-semibold">Authorization: Bearer {apiKey.substring(0, 12)}...</span>
        </p>
      </div>

      {/* Interactive Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {endpoints.map((ep) => (
            <button
              key={ep.id}
              type="button"
              onClick={() => {
                setActiveEndpoint(ep.id);
                setCustomPayload(JSON.stringify(ep.exampleBody, null, 2));
              }}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                activeEndpoint === ep.id
                  ? "bg-[#10B981]/12 border-[#10B981]"
                  : "bg-[#13171C] border-[#242C35] hover:border-[#313B47]"
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-xs font-bold mb-1">
                <span className="text-[#34D399]">{ep.method}</span>
                <span className="text-[#F3F6F9]">{ep.path}</span>
              </div>
              <p className="text-xs text-[#B4C0CC]">{ep.description}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 p-6 rounded-2xl bg-[#13171C] border border-[#242C35] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E252D]">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#F3F6F9]">
              <Terminal className="w-4 h-4 text-[#34D399]" />
              <span>Interactive Request Sandbox</span>
            </div>
            <button
              type="button"
              onClick={executeApiCall}
              disabled={isLoadingApi}
              className="px-4 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#04150E] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {isLoadingApi ? "Executing..." : "Send Request"}
            </button>
          </div>

          <div>
            <label className="text-xs font-medium text-[#B4C0CC] block mb-1.5">
              JSON Request Body
            </label>
            <textarea
              rows={6}
              value={customPayload}
              onChange={(e) => setCustomPayload(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[#0B0E11] border border-[#242C35] font-mono text-xs text-[#F3F6F9] outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-[#B4C0CC] mb-1.5">
              <span className="font-medium">Response Payload (JSON)</span>
              {apiResponse && (
                <span className="text-[#4ADE80] font-mono font-semibold">200 OK</span>
              )}
            </div>
            <pre className="p-4 rounded-xl bg-[#0B0E11] border border-[#242C35] font-mono text-xs text-[#D6DFE8] max-h-72 overflow-y-auto leading-relaxed">
              {apiResponse || "Click 'Send Request' to execute this live API call against the server."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
