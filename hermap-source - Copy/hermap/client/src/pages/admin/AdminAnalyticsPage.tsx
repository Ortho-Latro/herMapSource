import { BarChart3, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HorizontalBarChart, MonthlyTrendSvgChart } from '../../components/charts/AnalyticsCharts';
import { SkeletonCard } from '../../components/common/UIPrimitives';
import { apiRequest } from '../../services/api';

interface AnalyticsData {
  ethicsNotice: {
    summary: string;
    humanReviewRequired: boolean;
  };
  totals: {
    totalRequests: number;
    pendingTriage: number;
    activeCases: number;
    resolvedCases: number;
  };
  statisticalSummaries: string[];
  categoryBreakdown: { category: string; count: number }[];
  topAssistance: { service: string; count: number }[];
  topicBreakdown: { topic: string; count: number }[];
  monthlyTrends: { month: string; count: number }[];
  orgInsights: {
    organizationId: string;
    name: string;
    city: string;
    serviceAvailability: string;
    total: number;
    active: number;
    resolved: number;
  }[];
}

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AnalyticsData>('/api/analytics')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#7546A5]" />
          AI Service-Demand Analytics (Privacy-Protected)
        </h1>
        <p className="text-sm text-gray-600">
          Aggregated incident categories, service demand trends, and organization-level workload insights.
        </p>
      </div>

      {/* Mandatory AI Ethics Guardrail Notice */}
      <div className="rounded-2xl border-2 border-purple-200 bg-[#F2ECF8] p-5 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-[#542C78] shrink-0 mt-0.5" />
        <div className="text-sm text-[#24202B] space-y-1">
          <p className="font-bold text-[#542C78]">AI Ethics & Privacy Guardrails Enforced</p>
          <p>{data.ethicsNotice.summary}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Aggregated Requests', value: data.totals.totalRequests },
          { label: 'Pending Human Triage', value: data.totals.pendingTriage },
          { label: 'Active Assigned Cases', value: data.totals.activeCases },
          { label: 'Resolved / Closed', value: data.totals.resolvedCases },
        ].map((kpi) => (
          <div key={kpi.label} className="hermap-card p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase">{kpi.label}</p>
            <p className="text-3xl font-bold text-[#542C78] mt-1">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="hermap-card p-6 space-y-2">
        <h2 className="text-base font-bold text-[#24202B]">Generated Statistical Summaries</h2>
        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
          {data.statisticalSummaries.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          title="Aggregated Incident Categories"
          items={data.categoryBreakdown.map((c) => ({
            label: c.category.replace(/_/g, ' '),
            value: c.count,
          }))}
        />
        <HorizontalBarChart
          title="Frequently Requested Support Services"
          items={data.topAssistance.map((a) => ({
            label: a.service.replace(/_/g, ' '),
            value: a.count,
          }))}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          title="AI Non-Judgmental Topic Categorization"
          items={data.topicBreakdown.map((t) => ({ label: t.topic, value: t.count }))}
        />
        <MonthlyTrendSvgChart title="Monthly Support Demand Trend" data={data.monthlyTrends} />
      </div>

      <div className="hermap-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[#24202B]">Organization-Level Workload Insights</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {data.orgInsights.map((org) => (
            <div key={org.organizationId} className="rounded-xl border border-purple-100 p-4 bg-[#F7F7FA]">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#24202B]">{org.name}</h3>
                <span className="text-xs font-semibold text-[#7546A5]">{org.serviceAvailability}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{org.city}</p>
              <div className="flex gap-4 mt-3 text-xs font-semibold">
                <span className="text-[#542C78]">Total: {org.total}</span>
                <span className="text-indigo-700">Active: {org.active}</span>
                <span className="text-emerald-700">Resolved: {org.resolved}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
