import { useState } from 'react';
import { Terminal, Copy, Check } from 'lucide-react';
import { GlassCard, GlassButton, GlassBadge } from '@elhalc8n/ui';

export function InstallationGuide() {
  const [framework, setFramework] = useState<'next' | 'laravel' | 'vite'>('next');
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(id);
    setTimeout(() => setCopiedStep(null), 2000);
  };

  const getInitCommand = () => {
    if (framework === 'laravel') return 'npx @elhalc8n/ui init --framework laravel';
    if (framework === 'next') return 'npx @elhalc8n/ui init --framework next';
    return 'npx @elhalc8n/ui init --framework react-vite';
  };

  const getAddCommand = () => {
    return 'npx @elhalc8n/ui add glass-button glass-card stat-metric-card';
  };

  const getImportSnippet = () => {
    if (framework === 'laravel') {
      return `import { Head } from '@inertiajs/react';
import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { StatMetricCard } from '@/components/ui/stat-metric-card';

export default function Dashboard() {
  return (
    <div className="p-8 space-y-6">
      <Head title="Glassy Dashboard" />
      <StatMetricCard
        title="Total Revenue"
        value="$128,450"
        change={14.8}
        changeLabel="vs last month"
      />
      <GlassCard variant="glass">
        <GlassCardHeader>
          <GlassCardTitle>Welcome to Glassy Suite</GlassCardTitle>
        </GlassCardHeader>
        <GlassCardContent>
          <GlassButton variant="primary">Save Settings</GlassButton>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}`;
    }

    if (framework === 'next') {
      return `import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { StatMetricCard } from '@/components/ui/stat-metric-card';

export default function Page() {
  return (
    <div className="p-8 space-y-6">
      <StatMetricCard
        title="Active Users"
        value="38,200"
        change={8.4}
        changeLabel="vs last month"
      />
      <GlassCard variant="glass">
        <GlassCardHeader>
          <GlassCardTitle>Next.js App Router Glassmorphism</GlassCardTitle>
        </GlassCardHeader>
        <GlassCardContent>
          <GlassButton variant="primary">Deploy Service</GlassButton>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}`;
    }

    return `import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { StatMetricCard } from '@/components/ui/stat-metric-card';

export function App() {
  return (
    <div className="p-8 space-y-6">
      <StatMetricCard
        title="Total Revenue"
        value="$128,450"
        change={14.8}
        changeLabel="vs last month"
      />
      <GlassCard variant="glass">
        <GlassCardHeader>
          <GlassCardTitle>React SPA Dashboard</GlassCardTitle>
        </GlassCardHeader>
        <GlassCardContent>
          <GlassButton variant="primary">Take Action</GlassButton>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GlassBadge variant="primary" withDot>
              shadcn-style CLI & Copy-Paste
            </GlassBadge>
            <span className="text-xs text-slate-400">Zero vendor lock-in</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Quickstart Installation Guide
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add components directly into your own repository with full code ownership.
          </p>
        </div>

        {/* Framework Selector Pills */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs self-start sm:self-auto">
          {(
            [
              { id: 'next', label: 'Next.js' },
              { id: 'laravel', label: 'Laravel Inertia' },
              { id: 'vite', label: 'React (Vite)' },
            ] as const
          ).map((fw) => (
            <button
              key={fw.id}
              type="button"
              onClick={() => setFramework(fw.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                framework === fw.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {fw.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Step 1 */}
        <GlassCard variant="default" className="p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                Step 1: Initialize Project
              </span>
              <span className="text-[11px] font-mono text-slate-400">components.json</span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Setup theme & utility helpers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Detects {framework === 'laravel' ? 'Laravel Inertia' : framework === 'next' ? 'Next.js App Router' : 'Vite'}, configures aliases, injects 5-layer glassy styles, and generates <code className="text-indigo-400">cn.ts</code>.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-slate-950 font-mono text-xs text-slate-200 border border-white/10">
            <div className="flex items-center gap-2 truncate">
              <Terminal className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{getInitCommand()}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(getInitCommand(), 'init')}
              className="p-1 hover:text-indigo-400 transition-colors shrink-0 ml-2"
              title="Copy command"
            >
              {copiedStep === 'init' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </GlassCard>

        {/* Step 2 */}
        <GlassCard variant="default" className="p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                Step 2: Add Components
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {framework === 'laravel' ? 'resources/js/components/ui' : 'components/ui'}
              </span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Download source directly
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Copies clean TypeScript code into your project, automatically resolving internal dependencies and rewriting import aliases.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-slate-950 font-mono text-xs text-slate-200 border border-white/10">
            <div className="flex items-center gap-2 truncate">
              <Terminal className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{getAddCommand()}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(getAddCommand(), 'add')}
              className="p-1 hover:text-indigo-400 transition-colors shrink-0 ml-2"
              title="Copy command"
            >
              {copiedStep === 'add' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Code Usage Box */}
      <GlassCard variant="default" className="p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/50 dark:border-white/10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
              Step 3: Import & Enjoy
            </span>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Usage in your {framework === 'laravel' ? 'Laravel Inertia' : framework === 'next' ? 'Next.js' : 'React'} pages
            </h3>
          </div>
          <GlassButton
            variant="ghost"
            size="xs"
            onClick={() => copyToClipboard(getImportSnippet(), 'usage')}
            iconLeft={copiedStep === 'usage' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {copiedStep === 'usage' ? 'Copied' : 'Copy Code'}
          </GlassButton>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto glass-scrollbar max-h-72 border border-white/10">
          <pre>{getImportSnippet()}</pre>
        </div>
      </GlassCard>
    </div>
  );
}
