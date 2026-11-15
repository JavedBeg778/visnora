import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const metadata = {
  title: 'Privacy Policy — Visnora',
  description: 'Enterprise Privacy Policy and Data Governance Principles for the Visnora AI search visibility platform.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
              V
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Visnora</span>
          </Link>

          <div className="flex items-center space-x-3">
            <Link href="/">
              <Button variant="secondary" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                <span>Home</span>
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 w-full">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-card space-y-8">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Badge variant="brand" size="md">
                Data Governance
              </Badge>
              <Badge variant="neutral" size="md">
                Draft Privacy Policy
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Last Updated: November 15, 2026 • Effective Date: November 15, 2026
            </p>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 leading-relaxed">
            <p className="font-semibold mb-1">Notice: Draft Enterprise Privacy Policy</p>
            <p>
              This document outlines data collection, handling, and governance practices for the Visnora platform. It is provided as a transparent operational draft for enterprise evaluation.
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-slate-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
              <p>
                Visnora collects information necessary to deliver enterprise AI search visibility analytics:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li><strong>Account &amp; Identity Data:</strong> Email addresses, user display names, and organization affiliations authenticated via Supabase SSR.</li>
                <li><strong>Workspace &amp; Brand Configurations:</strong> Target brand names, competitor entities, tracked search prompts, and evaluation schedules configured by your team.</li>
                <li><strong>AI Evaluation Data:</strong> Prompt outputs, citations, brand mentions, and sentiment scores collected during scheduled or manual tracking runs.</li>
                <li><strong>Operational Telemetry:</strong> Request latency, token counts, error logs, and system metrics necessary for platform reliability and quota management.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">2. How We Use Collected Information</h2>
              <p>
                We use the data collected strictly for the following purposes:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Computing generative search visibility scores, mention rates, and share-of-voice benchmarks.</li>
                <li>Executing scheduled tracking jobs against requested AI provider endpoints.</li>
                <li>Enforcing role-based access control (RBAC) and tenant isolation across workspaces.</li>
                <li>Providing billing and subscription quota tracking.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">3. Multi-Tenant Architecture &amp; Data Isolation</h2>
              <p>
                Visnora enforces tenant data boundaries at the database engine level using PostgreSQL Row-Level Security (RLS) policies and cryptographically signed server sessions. Your prompts, brand analytics, and raw response archives are completely isolated and inaccessible to other organizations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">4. Third-Party AI Services</h2>
              <p>
                To evaluate brand visibility, curated prompts are submitted via secure API connections to frontier AI providers (e.g., Google Gemini and OpenAI). Visnora does not use customer proprietary data or confidential search prompts to train or fine-tune public foundation models.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">5. Cookies &amp; Session Management</h2>
              <p>
                Visnora utilizes HTTP-only, secure, SameSite cookies exclusively for maintaining authenticated user sessions and active organization context. We do not use third-party cross-site advertising cookies.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">6. Data Retention &amp; Deletion</h2>
              <p>
                Account and workspace data is retained for the duration of your active subscription. You may request deletion of your organization data, project history, and historical tracking runs at any time by contacting our support team.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">7. Security Governance</h2>
              <p>
                We implement industry-standard administrative, physical, and technical safeguards including encryption at rest (AES-256), encryption in transit (TLS 1.3), Content Security Policy (CSP), and automated security scanning.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">8. Contact Us</h2>
              <p>
                For questions regarding this Privacy Policy or our data governance practices, please reach out to <span className="font-mono text-slate-800">privacy@visnora.com</span>.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Visnora. All rights reserved. Enterprise B2B SaaS Platform.</p>
          <div className="flex items-center space-x-4">
            <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-slate-800 transition-colors">Terms of Service</Link>
            <span>•</span>
            <Link href="/login" className="hover:text-slate-800 transition-colors">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
