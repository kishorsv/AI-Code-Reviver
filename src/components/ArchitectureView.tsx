import React, { useState } from "react";
import {
  ArrowDown,
  Database,
  Globe,
  Lock,
  Cpu,
  Server,
  Zap,
  AlertTriangle,
} from "lucide-react";

export const ArchitectureView: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string>("payment-service");

  const nodes: Record<string, any> = {
    frontend: {
      title: "Client Layer / Web SDK",
      type: "Frontend",
      tech: "React 19 · TypeScript · Tailwind",
      health: 94,
      status: "healthy",
      latency: "12ms",
      description:
        "Direct client interaction surface communicating with API Gateway via HTTPS / REST.",
      risks: ["XSS sanitization on user input", "CORS policy misconfiguration"],
    },
    "api-gateway": {
      title: "API Gateway & Ingress Router",
      type: "Gateway",
      tech: "Express · Nginx · Rate Limiter",
      health: 88,
      status: "healthy",
      latency: "4ms",
      description:
        "Handles JWT token extraction, client rate limiting, and route dispatching.",
      risks: ["DDoS rate-limit exhaustion", "Missing TLS termination"],
    },
    "auth-service": {
      title: "Auth Gateway Microservice",
      type: "Security & IAM",
      tech: "Python · JWT · bcrypt",
      health: 74,
      status: "at_risk",
      latency: "25ms",
      description:
        "Token validation, user permission authorization, and session verification.",
      risks: [
        "Weak cryptographic hashing detected in legacy modules",
        "Loose equality on roles",
      ],
    },
    "payment-service": {
      title: "Payment Core Engine",
      type: "Domain Core",
      tech: "TypeScript · Node.js · Stripe SDK",
      health: 68,
      status: "critical",
      latency: "45ms",
      description:
        "Processes payment intents, ledger updates, and transactional idempotency.",
      risks: [
        "SQL Injection in customer lookup",
        "Hardcoded API secret",
        "O(N²) quadratic audit loop",
      ],
    },
    database: {
      title: "Primary Relational DB",
      type: "Data Layer",
      tech: "PostgreSQL 16 · Connection Pool",
      health: 92,
      status: "healthy",
      latency: "2ms",
      description:
        "Stores transactional records, audit logs, customer profiles, and ledger balances.",
      risks: [
        "Unindexed foreign key queries",
        "Connection pool starvation under spikes",
      ],
    },
    "stripe-api": {
      title: "Stripe Payment Gateway",
      type: "External Service",
      tech: "Third-Party API · Webhooks",
      health: 99,
      status: "healthy",
      latency: "120ms",
      description:
        "External payment processor with webhook confirmation dispatch.",
      risks: [
        "Webhook signature verification requirement",
        "Idempotency replay attacks",
      ],
    },
  };

  const current = nodes[selectedNode] || nodes["payment-service"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[#E2E8F0]">
        <p className="text-xs font-medium text-[#1D4ED8] mb-1">
          Dependency Analysis · 6 service nodes
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Project Architecture Topology Map
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Select any node to inspect service latency, technology stack, and detected architectural risk vectors.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Interactive Canvas */}
        <div className="lg:col-span-8 p-8 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col items-center justify-center space-y-6">
          {/* Layer 1 */}
          <button
            type="button"
            onClick={() => setSelectedNode("frontend")}
            className={`w-72 p-4 rounded-xl border transition-colors cursor-pointer text-center ${
              selectedNode === "frontend"
                ? "bg-[#EFF6FF] border-[#1D4ED8]"
                : "bg-[#F8FAFC] border-[#DCE3EE] hover:border-[#94A3B8]"
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
              <Globe className="w-4 h-4 text-[#1D4ED8]" /> Client Frontend SDK
            </div>
            <div className="text-xs font-mono text-[#64748B] mt-1">
              React 19 · TypeScript
            </div>
          </button>

          <ArrowDown className="w-4 h-4 text-[#94A3B8]" />

          {/* Layer 2 */}
          <button
            type="button"
            onClick={() => setSelectedNode("api-gateway")}
            className={`w-80 p-4 rounded-xl border transition-colors cursor-pointer text-center ${
              selectedNode === "api-gateway"
                ? "bg-[#EFF6FF] border-[#1D4ED8]"
                : "bg-[#F8FAFC] border-[#DCE3EE] hover:border-[#94A3B8]"
            }`}
          >
            <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
              <Server className="w-4 h-4 text-[#1D4ED8]" /> API Gateway & Rate Limiter
            </div>
            <div className="text-xs font-mono text-[#64748B] mt-1">
              Ingress Router · TLS
            </div>
          </button>

          <div className="flex items-center gap-24 text-[#94A3B8]">
            <ArrowDown className="w-4 h-4" />
            <ArrowDown className="w-4 h-4" />
          </div>

          {/* Layer 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl">
            <button
              type="button"
              onClick={() => setSelectedNode("auth-service")}
              className={`p-4 rounded-xl border transition-colors cursor-pointer text-center ${
                selectedNode === "auth-service"
                  ? "bg-[#FFFBEB] border-[#D97706]"
                  : "bg-[#FFFDF5] border-[#FDE68A] hover:border-[#D97706]"
              }`}
            >
              <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
                <Lock className="w-4 h-4 text-[#B45309]" /> Auth Gateway
              </div>
              <div className="text-xs font-mono text-[#B45309] mt-1">
                Python · JWT Auth
              </div>
              <div className="text-[11px] font-mono text-[#64748B] mt-1 tabular-nums">
                Health: 74% · At Risk
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedNode("payment-service")}
              className={`p-4 rounded-xl border transition-colors cursor-pointer text-center ${
                selectedNode === "payment-service"
                  ? "bg-[#FEF2F2] border-[#DC2626]"
                  : "bg-[#FFFBFB] border-[#FECACA] hover:border-[#DC2626]"
              }`}
            >
              <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
                <Cpu className="w-4 h-4 text-[#B91C1C]" /> Payment Core Engine
              </div>
              <div className="text-xs font-mono text-[#B91C1C] mt-1">
                TypeScript · Express
              </div>
              <div className="text-[11px] font-mono text-[#B91C1C] mt-1 font-semibold tabular-nums">
                3 Critical Findings
              </div>
            </button>
          </div>

          <ArrowDown className="w-4 h-4 text-[#94A3B8]" />

          {/* Layer 4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl">
            <button
              type="button"
              onClick={() => setSelectedNode("database")}
              className={`p-4 rounded-xl border transition-colors cursor-pointer text-center ${
                selectedNode === "database"
                  ? "bg-[#EFF6FF] border-[#1D4ED8]"
                  : "bg-[#F8FAFC] border-[#DCE3EE] hover:border-[#94A3B8]"
              }`}
            >
              <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
                <Database className="w-4 h-4 text-[#1D4ED8]" /> PostgreSQL Database
              </div>
              <div className="text-xs font-mono text-[#64748B] mt-1">
                Port 5432 · Scaled
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedNode("stripe-api")}
              className={`p-4 rounded-xl border transition-colors cursor-pointer text-center ${
                selectedNode === "stripe-api"
                  ? "bg-[#EFF6FF] border-[#1D4ED8]"
                  : "bg-[#F8FAFC] border-[#DCE3EE] hover:border-[#94A3B8]"
              }`}
            >
              <div className="flex items-center justify-center gap-2 font-display font-bold text-[#0F172A] text-sm">
                <Zap className="w-4 h-4 text-[#1D4ED8]" /> Stripe API Webhooks
              </div>
              <div className="text-xs font-mono text-[#64748B] mt-1">
                External Payment Rails
              </div>
            </button>
          </div>
        </div>

        {/* Node Inspector */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-[#E2E8F0] space-y-6">
          <div className="flex items-start justify-between pb-4 border-b border-[#EEF2F7]">
            <div>
              <span className="text-xs font-medium text-[#1D4ED8]">
                {current.type}
              </span>
              <h2 className="font-display text-lg font-bold text-[#0F172A] mt-0.5">
                {current.title}
              </h2>
            </div>
            <span
              className={`text-xs font-semibold capitalize ${
                current.status === "healthy"
                  ? "text-[#15803D]"
                  : current.status === "at_risk"
                  ? "text-[#B45309]"
                  : "text-[#B91C1C]"
              }`}
            >
              {current.status.replace("_", " ")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 py-3 border-b border-[#EEF2F7] font-mono tabular-nums">
            <div>
              <div className="text-[11px] font-sans text-[#64748B]">
                Health Score
              </div>
              <div className="text-lg font-bold text-[#0F172A]">
                {current.health} / 100
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[#64748B]">
                Avg Latency
              </div>
              <div className="text-lg font-bold text-[#0F172A]">
                {current.latency}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#0F172A] mb-1">
              Architecture Role
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              {current.description}
            </p>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#0F172A] mb-2">
              Detected Risk Vectors
            </div>
            <div className="space-y-2 text-xs">
              {current.risks.map((risk: string, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-start gap-2"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>{risk}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#0F172A] mb-1">
              Technology Stack
            </div>
            <div className="text-xs font-mono text-[#475569] p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              {current.tech}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
