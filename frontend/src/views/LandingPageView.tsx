import React from 'react';
import {
  FileCheck2,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Layers,
  BookOpen,
  CheckCircle2,
  Compass,
  FileText
} from 'lucide-react';

interface LandingPageViewProps {
  onEnterApp: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onEnterApp }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text selection:bg-brand-lime selection:text-black">
      {/* Top Bar */}
      <header className="border-b border-light-border dark:border-dark-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-lime flex items-center justify-center font-display font-bold text-black text-xl">
            P
          </div>
          <div>
            <span className="font-display font-bold text-xl tracking-tight">
              Policy<span className="text-brand-lime">IQ</span>
            </span>
            <span className="ml-2 text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
              Enterprise System
            </span>
          </div>
        </div>

        <button
          onClick={onEnterApp}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-lime hover:bg-brand-limeHover text-black font-semibold text-sm transition-all shadow-md hover:shadow-brand-lime/20 group"
        >
          <span>Open Workspace</span>
          <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </header>

      {/* Hero Section */}
      <section className="relative px-8 py-20 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-mono mb-6">
          <Sparkles size={14} />
          <span>Zero-Hallucination Retrieval Augmented Generation</span>
        </div>

        <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-light-text dark:text-dark-text max-w-4xl mx-auto leading-[1.08]">
          Every policy. <br />
          <span className="text-brand-lime underline decoration-brand-lime/40 decoration-wavy decoration-2">
            One intelligent conversation.
          </span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-light-muted dark:text-dark-muted max-w-2xl mx-auto font-normal leading-relaxed">
          Turn complex policy documents into searchable knowledge. Ask questions, discover answers, and understand every rule with AI-powered document intelligence.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onEnterApp}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-lime hover:bg-brand-limeHover text-black font-semibold text-base transition-all shadow-lg hover:shadow-brand-lime/20 group"
          >
            <span>Launch System Dashboard</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <a
            href="#features"
            className="px-6 py-3.5 rounded-xl border border-light-border dark:border-dark-border hover:bg-light-surface dark:hover:bg-dark-surface font-medium text-sm transition-colors text-light-text dark:text-dark-text"
          >
            Explore Architecture
          </a>
        </div>

        {/* Hero Interactive Preview Card */}
        <div className="mt-16 rounded-2xl border border-light-border dark:border-dark-border bg-light-surface/90 dark:bg-dark-surface/90 p-6 shadow-2xl backdrop-blur text-left">
          <div className="flex items-center justify-between border-b border-light-border dark:border-dark-border pb-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              <span className="ml-3 font-mono text-xs text-light-muted dark:text-dark-muted">
                policyiq-dual-pane-rag-preview.tsx
              </span>
            </div>
            <span className="font-mono text-xs text-brand-lime bg-brand-lime/10 px-2 py-0.5 rounded border border-brand-lime/20">
              Citation-Preserved Verification
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: AI Grounded Response */}
            <div className="bg-light-elevated dark:bg-dark-elevated rounded-xl p-5 border border-light-border dark:border-dark-border">
              <div className="flex items-center gap-2 text-xs font-mono text-brand-lime mb-2 font-semibold">
                <Sparkles size={14} />
                <span>GROUNDED RESPONSE</span>
              </div>
              <p className="text-sm font-medium mb-3">
                Q: "How many unused PTO days can an employee carry over to the next year?"
              </p>
              <div className="text-xs text-light-muted dark:text-dark-muted space-y-2 leading-relaxed">
                <p>
                  According to the organizational leave guidelines, a maximum of 
                  <strong className="text-brand-lime"> 5 unused PTO days</strong> may be carried over into the subsequent calendar year.
                </p>
                <p>
                  Any remaining unused PTO beyond the 5-day limit is forfeited on December 31st without financial compensation.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-light-border dark:border-dark-border flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-brand-coral/10 text-brand-coral text-[11px] font-mono border border-brand-coral/20 cursor-pointer">
                  <FileCheck2 size={12} />
                  <span>[Doc: HR_Leave_Policy_2024.txt, Page: 1]</span>
                </div>
                <span className="text-[10px] font-mono text-brand-lime">100% Grounded</span>
              </div>
            </div>

            {/* Right: Direct Passage Verification */}
            <div className="bg-light-elevated dark:bg-dark-elevated rounded-xl p-5 border border-light-border dark:border-dark-border">
              <div className="flex items-center gap-2 text-xs font-mono text-brand-lavender mb-2 font-semibold">
                <FileText size={14} />
                <span>SOURCE DOCUMENT PASSAGE</span>
              </div>
              <p className="text-xs font-mono text-light-muted dark:text-dark-muted mb-2">
                HR_Leave_and_Remote_Work_Policy_2024.txt (Page 1)
              </p>
              <div className="text-xs bg-light-surface dark:bg-dark-surface p-3.5 rounded-lg border border-light-border dark:border-dark-border font-mono text-light-text dark:text-dark-text leading-relaxed">
                "...Full-time regular employees accrue 24 days of Paid Time Off (PTO) per calendar year... 
                <mark className="bg-brand-lime/30 text-light-text dark:text-dark-text px-1 py-0.5 rounded font-bold">
                  A maximum of 5 unused PTO days may be carried over into the subsequent calendar year; any remaining excess unused PTO is forfeited on December 31st without financial compensation.
                </mark>"
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="px-8 py-20 border-t border-light-border dark:border-dark-border max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="font-mono text-xs text-brand-lime uppercase tracking-widest">
            Core Architecture
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">
            Engineered for Compliance & Factual Defense
          </h2>
          <p className="text-light-muted dark:text-dark-muted mt-3 max-w-xl mx-auto text-sm">
            PolicyIQ bridges the gap between static compliance manuals and conversational intelligence with absolute auditability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-brand-lime/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-brand-lime/10 text-brand-lime flex items-center justify-center mb-4">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Anti-Hallucination Guardrails</h3>
            <p className="text-xs text-light-muted dark:text-dark-muted leading-relaxed">
              Strict system prompt boundaries reject speculation. If an answer cannot be proven from retrieved passages, the engine explicitly confirms lack of evidence.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-brand-coral/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-brand-coral/10 text-brand-coral flex items-center justify-center mb-4">
              <Layers size={20} />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Page-Preserving Chunking</h3>
            <p className="text-xs text-light-muted dark:text-dark-muted leading-relaxed">
              Every document is parsed per physical page. Document ID, Document Name, and Page Number are forever bound to every vector chunk.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-brand-lavender/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-brand-lavender/10 text-brand-lavender flex items-center justify-center mb-4">
              <Compass size={20} />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Dual-Pane Document Viewer</h3>
            <p className="text-xs text-light-muted dark:text-dark-muted leading-relaxed">
              Clickable citation chips in the chat immediately switch the view to the cited document page and highlight referenced sentences in context.
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <button
            onClick={onEnterApp}
            className="px-8 py-4 rounded-xl bg-brand-lime hover:bg-brand-limeHover text-black font-semibold text-base transition-all shadow-lg hover:shadow-brand-lime/20"
          >
            Enter PolicyIQ Workspace
          </button>
        </div>
      </section>
    </div>
  );
};
