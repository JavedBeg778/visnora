import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const metadata = {
  title: 'Terms of Service — Visnora',
  description: 'Terms of Service and Enterprise Usage Guidelines for the Visnora AI search visibility platform.',
};

export default function TermsOfServicePage() {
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
                Legal Documentation
              </Badge>
              <Badge variant="neutral" size="md">
                Draft Enterprise Policy
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Last Updated: November 15, 2026 • Effective Date: November 15, 2026
            </p>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 leading-relaxed">
            <p className="font-semibold mb-1">Notice: Draft Enterprise Terms</p>
            <p>
              This document represents the operational draft terms governing access to and usage of the Visnora AI search visibility SaaS platform. These terms are structured for enterprise and B2B SaaS evaluation.
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed space-y-6 text-slate-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
              <p>
                By registering for, accessing, or using the Visnora platform (&ldquo;Service&rdquo;), you agree to be bound by these Terms of Service. If you are entering into this agreement on behalf of a company, organization, or other legal entity, you represent that you have the authority to bind such entity to these terms.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">2. Service Description &amp; Scope</h2>
              <p>
                Visnora provides an enterprise generative search intelligence platform. The Service enables organizations to measure brand discovery, analyze citation sources, benchmark competitor presence, and monitor sentiment across frontier AI models (including Google Gemini and OpenAI).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">3. User Accounts, Workspaces &amp; Tenant Isolation</h2>
              <p>
                Access to the platform requires an authenticated account. Visnora enforces strict multi-tenant row-level security (RLS) and cryptographically verified server sessions. You are responsible for safeguarding your credentials and for all activities conducted within your organization and workspaces.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">4. Permitted Use &amp; Restrictions</h2>
              <p>
                You agree to use the Service in compliance with applicable laws and acceptable use standards. You agree not to:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Reverse engineer, decompile, or attempt to extract source code from the platform.</li>
                <li>Attempt to bypass authentication boundaries, tenant isolation controls, or rate limits.</li>
                <li>Submit queries designed to generate unlawful, defamatory, or abusive content.</li>
                <li>Resell, sublicense, or redistribute platform intelligence data without authorization.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">5. AI Model Querying &amp; Third-Party Services</h2>
              <p>
                The Service queries third-party generative AI models (such as Google Gemini and OpenAI) on behalf of customers to assess search presence. While Visnora uses structured statistical sampling and grounding sources to extract evidence, model outputs are inherently dynamic and generative.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">6. Intellectual Property &amp; Customer Data</h2>
              <p>
                You retain all rights, title, and interest in and to your brand assets, curated prompts, and proprietary business data. Visnora retains all rights, title, and interest in the platform software, analytics engines, scoring methodologies, and user interfaces.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">7. Disclaimer of Warranties &amp; Limitation of Liability</h2>
              <p>
                The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the maximum extent permitted by applicable law, Visnora disclaims all warranties, express or implied. In no event shall Visnora be liable for indirect, incidental, special, consequential, or punitive damages.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">8. Contact Information</h2>
              <p>
                Questions regarding these Terms of Service may be directed to <span className="font-mono text-slate-800">support@visnora.com</span>.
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
            <Link href="/privacy" className="hover:text-slate-800 transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link href="/login" className="hover:text-slate-800 transition-colors">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
