import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  HelpCircle,
  MessageCircle,
  Share2,
  ShieldCheck
} from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Button, Card, EmptyState } from '../components/UI';
import { FeatureIllustration, HeroPassportMockup } from '../components/Visuals';
import { SERVICE_OFFERINGS } from '../config/constants';
import { useToast } from '../context/ToastContext';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();
  const offering = SERVICE_OFFERINGS.find((o) => o.slug === slug);

  if (!offering) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Offering Not Found"
            description="The requested service or subscription tier does not exist."
            action={
              <Link to="/services">
                <Button>Back to Services Catalog</Button>
              </Link>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const related = SERVICE_OFFERINGS.filter((o) => offering.relatedSlugs.includes(o.slug));

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast({ type: 'success', title: 'Link Copied', message: 'Offering URL copied to clipboard.' });
    } catch {
      showToast({ type: 'info', title: 'Share Link', message: shareUrl });
    }
  };

  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(
    `${offering.title} — ${offering.priceLabel} on ProofPort: ${shareUrl}`
  )}`;
  const linkedinShare = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  const illustrationKind =
    offering.category === 'ASSESSMENT'
      ? offering.tradeFamily === 'QC_INSPECTOR'
        ? 'rubric'
        : 'evidence'
      : offering.category === 'EMPLOYER_PLAN'
        ? 'search'
        : 'expiry';

  return (
    <PublicLayout>
      {/* Top Hero Header */}
      <section className="border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt-600 hover:underline dark:text-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Services
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-700 dark:bg-sky-950 dark:text-sky-300">
                <ShieldCheck className="h-4 w-4 text-verified-600" />
                {offering.badge}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                {offering.title}
              </h1>
              <p className="mt-2 text-base font-medium text-slate-600 dark:text-slate-300 sm:text-lg">
                {offering.subtitle}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {offering.description}
              </p>

              {/* Pricing Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Deterministic Pricing
                  </p>
                  <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    {offering.priceLabel}{' '}
                    <span className="text-xs font-normal text-slate-500">{offering.billingUnit}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link to={offering.ctaPath}>
                    <Button size="lg">{offering.ctaLabel}</Button>
                  </Link>
                  <Link to="/contact">
                    <Button size="lg" variant="secondary">
                      Ask Pilot Team
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Social Sharing */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                  <Share2 className="h-3.5 w-3.5" /> Share:
                </span>
                <a
                  href={whatsappShare}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                <a
                  href={linkedinShare}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-cobalt-100 bg-cobalt-50 px-2.5 py-1 font-semibold text-cobalt-700 hover:bg-cobalt-100 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300"
                >
                  LinkedIn
                </a>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              {offering.slug === 'welder-practical-passport' ? (
                <HeroPassportMockup />
              ) : (
                <FeatureIllustration kind={illustrationKind} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Specifications, Eligibility & Benefits */}
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Scope & Specifications" subtitle="Exact verification & plan parameters">
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {offering.scopeSpecs.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Eligibility & Requirements" subtitle="Who this offering is designed for">
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {offering.eligibility.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Key Benefits & Outcomes" subtitle="Operational trust advantages">
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {offering.benefits.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Offering FAQs & Verified Reviews Slot */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Offering FAQs" subtitle="Common questions & terms">
            <div className="space-y-4">
              {offering.faqs.map((faq) => (
                <div key={faq.q} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                  <p className="flex items-start gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-600 dark:text-sky-400" />
                    <span>{faq.q}</span>
                  </p>
                  <p className="mt-1 pl-6 text-sm text-slate-600 dark:text-slate-300">{faq.a}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Verified Customer Reviews"
            subtitle="Published only from verified completed engagements"
          >
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Placeholder • Pilot Validation Cohort Active
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Verified employer and candidate reviews for <strong>{offering.title}</strong> will appear automatically
                once initial 90-day pilot engagements are completed and approved.
              </p>
            </div>
          </Card>
        </div>

        {/* Related Offerings */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Related Offerings</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {related.map((rel) => (
                <Card key={rel.slug} className="flex flex-col justify-between sm:flex-row sm:items-center">
                  <div>
                    <span className="text-xs font-bold text-cobalt-600 dark:text-sky-400">{rel.badge}</span>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                      {rel.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{rel.priceLabel} • {rel.billingUnit}</p>
                  </div>
                  <Link to={`/services/${rel.slug}`} className="mt-4 sm:mt-0 sm:shrink-0">
                    <Button variant="secondary" size="sm">
                      View Details
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
