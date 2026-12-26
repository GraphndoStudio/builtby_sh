"use client";

import { useState } from "react";
import {
  Bot,
  Check,
  Copy,
  KeyRound,
  MessageCircle,
  Send,
  Sparkles,
  Terminal,
  Webhook,
} from "lucide-react";

interface StudioAiIntegrationsProps {
  onQuickPrompt: (docType: "invoice" | "letterhead" | "proposal", prompt: string) => void;
}

export function StudioAiIntegrations({ onQuickPrompt }: StudioAiIntegrationsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://builtby-sh.vercel.app";
  const agentEndpoint = `${origin}/api/agent/graphndo`;

  const copy = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey((p) => (p === id ? null : p)), 2000);
  };

  const curlInvoice = `curl -X POST "${agentEndpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_GRAPHNDO_AGENT_API_KEY" \\
  -d '{
    "action": "create_invoice",
    "prompt": "Invoice Acme Studio +91 9876543210 for 1 website ₹12000 and hosting ₹2500, paid"
  }'`;

  const n8nJson = `{
  "action": "create_invoice",
  "prompt": "{{ $json.message.text }}"
}`;

  const markPaidCurl = `curl -X POST "${agentEndpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_GRAPHNDO_AGENT_API_KEY" \\
  -d '{ "action": "mark_paid", "invoiceNumber": "GND/2026/002" }'`;

  return (
    <div className="space-y-5">
      {/* Hero Status Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-[#231032] via-[#150b20] to-[#0d0714] p-5 md:p-6">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-fuchsia-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Gemini AI Active · gemini-3.5-flash-lite
            </div>
            <h2 className="text-xl font-semibold text-white">
              AI Command Center &amp; Integrations
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[#b9a7c8]">
              Connect WhatsApp, Telegram, n8n, Zapier, or any custom AI agent directly to your
              GRAPHNDO billing engine using your protected secret endpoint below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onQuickPrompt(
                  "invoice",
                  "Invoice Cine.arc Productions for 1 website redesign ₹12000 and 1 year hosting ₹2500, partial advance ₹5000 paid",
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition-opacity hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5" /> Test AI Invoice
            </button>
          </div>
        </div>
      </div>

      {/* API Keys & Env Vars Card */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300">
            <KeyRound className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Environment API Keys</h3>
            <p className="text-[11px] text-[#9b89aa]">
              Keys are stored strictly server-side (Vercel Environment Variables) — never exposed in browser code.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {[
            {
              keyName: "GEMINI_API_KEY",
              desc: "Powers in-app AI Draft & external agent natural language parsing.",
              badge: "Configured in Vercel",
            },
            {
              keyName: "GRAPHNDO_AGENT_API_KEY",
              desc: "Secret Bearer token required by WhatsApp, Telegram, n8n, or external AI bots.",
              badge: "Add in Vercel Env",
            },
          ].map((env) => (
            <div
              key={env.keyName}
              className="rounded-xl border border-white/[0.07] bg-[#0b0710] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs font-semibold text-fuchsia-300">
                  {env.keyName}
                </code>
                <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[10px] text-[#b9a7c8]">
                  {env.badge}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#9b89aa]">{env.desc}</p>
              <button
                type="button"
                onClick={() => copy(env.keyName, env.keyName)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#d8c8e6] hover:text-white"
              >
                {copiedKey === env.keyName ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedKey === env.keyName ? "Copied key name" : "Copy key name"}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Channel Connectors Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: MessageCircle,
            title: "WhatsApp Bot",
            status: "Via n8n / Twilio / Meta",
            color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
            desc: "Forward any WhatsApp client message to your webhook and have Gemini generate & save the invoice automatically.",
          },
          {
            icon: Send,
            title: "Telegram Bot",
            status: "Via Webhook / n8n",
            color: "text-sky-300 bg-sky-500/10 border-sky-500/20",
            desc: "Send a voice or text note to your private Telegram bot to create invoices, proposals, or mark bills paid from your phone.",
          },
          {
            icon: Bot,
            title: "Custom AI / MCP",
            status: "REST JSON Endpoint",
            color: "text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/20",
            desc: "Plug `/api/agent/graphndo` directly into ChatGPT Actions, Claude MCP servers, Zapier, or Make.com scenarios.",
          },
        ].map(({ icon: Icon, title, status, color, desc }) => (
          <div
            key={title}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10px] text-[#b9a7c8]">
                  Ready
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <p className="text-[11px] text-[#9b89aa]">{status}</p>
              </div>
              <p className="text-xs leading-relaxed text-[#a895b8]">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Endpoint & Copy-Ready Snippets */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300">
              <Webhook className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Protected Agent Endpoint</h3>
              <p className="text-[11px] text-[#9b89aa]">
                Supports GET (summary &amp; list) and POST (create_invoice, create_letterhead, create_proposal, mark_paid).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09060d] px-3.5 py-2.5">
          <Terminal className="h-4 w-4 shrink-0 text-fuchsia-400" />
          <code className="flex-1 truncate font-mono text-xs text-white">{agentEndpoint}</code>
          <button
            type="button"
            onClick={() => copy("endpoint", agentEndpoint)}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/[0.14]"
          >
            {copiedKey === "endpoint" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            <span>{copiedKey === "endpoint" ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b9a7c8]">
                Create Invoice (cURL)
              </span>
              <button
                type="button"
                onClick={() => copy("curl", curlInvoice)}
                className="text-[11px] text-fuchsia-300 hover:text-white"
              >
                {copiedKey === "curl" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#09060d] p-3.5 font-mono text-[11px] leading-relaxed text-[#d4c4e0]">
              {curlInvoice}
            </pre>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b9a7c8]">
                n8n / Telegram Body
              </span>
              <button
                type="button"
                onClick={() => copy("n8n", n8nJson)}
                className="text-[11px] text-fuchsia-300 hover:text-white"
              >
                {copiedKey === "n8n" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#09060d] p-3.5 font-mono text-[11px] leading-relaxed text-[#d4c4e0]">
              {n8nJson}
            </pre>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b9a7c8]">
                Mark Paid (cURL)
              </span>
              <button
                type="button"
                onClick={() => copy("paid", markPaidCurl)}
                className="text-[11px] text-fuchsia-300 hover:text-white"
              >
                {copiedKey === "paid" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.07] bg-[#09060d] p-3 font-mono text-[10.5px] leading-relaxed text-[#d4c4e0]">
              {markPaidCurl}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
