import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, EmptyState, SkeletonBlock, StatusBadge } from '../components/UI';
import { SERVICE_OFFERINGS } from '../config/constants';
import { api } from '../services/api';
import type { SkillTaxonomyItem } from '../types';

export const ServicesCatalogPage: React.FC = () => {
  const [category, setCategory] = useState<'ALL' | 'ASSESSMENT' | 'EMPLOYER_PLAN' | 'PARTNER_PROGRAM'>('ALL');
  const [query, setQuery] = useState('');
  const [taxonomy, setTaxonomy] = useState<SkillTaxonomyItem[]>([]);
  const [loadingTax, setLoadingTax] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getTaxonomy()
      .then((res) => {
        if (active) setTaxonomy(res.taxonomy || []);
      })
      .catch(() => {
        // Non-blocking: static service offerings remain fully browsable
      })
      .finally(() => {
        if (active) setLoadingTax(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICE_OFFERINGS.filter((item) => {
      const catMatch = category === 'ALL' || item.category === category;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, query]);

  return (
    <PublicLayout>
      <div className="border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-700 dark:bg-sky-950 dark:text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            Catalog &amp; Verification Standards
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Verification Services &amp; Employer Plans
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Explore practical trade assessments, agency &amp; contractor subscriptions, and training partner programs—each
            with deterministic pricing and transparent rubrics.
          </p>

          {/* Filter Bar */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'ALL', label: 'All Offerings' },
                { key: 'ASSESSMENT', label: 'Trade Assessments' },
                { key: 'EMPLOYER_PLAN', label: 'Employer Plans' },
                { key: 'PARTNER_PROGRAM', label: 'Partners & Assessors' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key as typeof category)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    category === tab.key
                      ? 'bg-cobalt-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search trades or plans..."
                aria-label="Search offerings"
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Offering Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching offerings"
            description="Adjust your category filter or search term to view available services."
            action={
              <Button variant="secondary" onClick={() => { setCategory('ALL'); setQuery(''); }}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Card key={item.slug} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-cobalt-50 px-2.5 py-1 text-[11px] font-bold text-cobalt-700 dark:bg-sky-950 dark:text-sky-300">
                      {item.badge}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{item.category.replace('_', ' ')}</span>
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                    <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                      {item.priceLabel}{' '}
                      <span className="text-xs font-normal text-slate-500">{item.billingUnit}</span>
                    </p>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {item.scopeSpecs.slice(0, 3).map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verified-600" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex gap-2">
                  <Link to={`/services/${item.slug}`} className="flex-1">
                    <Button variant="secondary" className="w-full" icon={<ArrowRight className="h-3.5 w-3.5" />}>
                      Full Specs
                    </Button>
                  </Link>
                  <Link to={item.ctaPath} className="flex-1">
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Live Active Skill Taxonomy Matrix */}
      <section className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Live Practical Skill Taxonomy &amp; Deterministic Assessment Fees
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Synced directly from the authoritative ProofPort SkillTaxonomy sheet when backend is connected.
          </p>

          <div className="mt-6">
            {loadingTax ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonBlock className="h-36" />
                <SkeletonBlock className="h-36" />
                <SkeletonBlock className="h-36" />
              </div>
            ) : taxonomy.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                Connect your deployed Google Apps Script Web App URL (<code className="font-mono">VITE_GAS_API_URL</code>)
                to load live Admin-managed skill rubrics.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {taxonomy.map((skill) => (
                  <Card key={skill.skillId}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-sky-400">
                        {skill.skillCode}
                      </span>
                      <StatusBadge status={skill.tradeFamily} />
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {skill.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{skill.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-xs dark:border-slate-800">
                      <span>L1: ${skill.feeL1}</span>
                      <span>L2: ${skill.feeL2}</span>
                      <span>L3: ${skill.feeL3}</span>
                      <span className="text-slate-500">{skill.defaultExpiryMonths}mo</span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
