import { prisma } from '../config/db.js';
import { safeJsonParseArray } from '../utils/sanitize.js';

/**
 * Non-judgmental topic categorization for aggregated service-demand analytics ONLY.
 * NEVER evaluates truthfulness, NEVER predicts individual violence risk,
 * and NEVER auto-rejects or denies support.
 */
export function categorizeRequestTopic(category: string, assistanceTypes: string[]): string {
  const assists = assistanceTypes.map((a) => a.toUpperCase());
  if (assists.includes('MEDICAL') || assists.includes('SHELTER')) {
    return 'Medical & Safe Shelter Demand';
  }
  if (category === 'ONLINE_HARASSMENT' || assists.includes('DIGITAL_SAFETY')) {
    return 'Digital Harassment & Cyber Safety';
  }
  if (category === 'ECONOMIC_ABUSE' || assists.includes('ECONOMIC_EMPOWERMENT')) {
    return 'Economic Empowerment & Legal Aid';
  }
  if (assists.includes('LEGAL')) {
    return 'Legal Aid & Rights Navigation';
  }
  if (assists.includes('PSYCHOLOGICAL') || assists.includes('COUNSELING')) {
    return 'Psychological & Trauma Counseling';
  }
  return 'General Confidential Support';
}

export async function generateAggregatedAIAnalytics() {
  // Explicitly select ONLY non-identifying, non-narrative fields (NO description, NO userId!)
  const requests = await prisma.supportRequest.findMany({
    select: {
      id: true,
      category: true,
      status: true,
      assistanceTypes: true,
      aiTopicTag: true,
      assignedOrgId: true,
      createdAt: true,
    },
  });

  const organizations = await prisma.organization.findMany({
    select: {
      id: true,
      name: true,
      city: true,
      approvalStatus: true,
      serviceAvailability: true,
    },
  });

  const categoryCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  const assistanceCounts: Record<string, number> = {};
  const topicCounts: Record<string, number> = {};
  const monthlyTrendMap: Record<string, number> = {};
  const orgWorkloadMap: Record<string, { total: number; active: number; resolved: number }> = {};

  for (const r of requests) {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;

    const assists = safeJsonParseArray(r.assistanceTypes);
    for (const a of assists) {
      assistanceCounts[a] = (assistanceCounts[a] || 0) + 1;
    }

    const topic = r.aiTopicTag || categorizeRequestTopic(r.category, assists);
    topicCounts[topic] = (topicCounts[topic] || 0) + 1;

    const monthKey = r.createdAt.toISOString().slice(0, 7); // YYYY-MM
    monthlyTrendMap[monthKey] = (monthlyTrendMap[monthKey] || 0) + 1;

    if (r.assignedOrgId) {
      if (!orgWorkloadMap[r.assignedOrgId]) {
        orgWorkloadMap[r.assignedOrgId] = { total: 0, active: 0, resolved: 0 };
      }
      orgWorkloadMap[r.assignedOrgId].total += 1;
      if (r.status === 'RESOLVED' || r.status === 'CLOSED') {
        orgWorkloadMap[r.assignedOrgId].resolved += 1;
      } else {
        orgWorkloadMap[r.assignedOrgId].active += 1;
      }
    }
  }

  const topAssistance = Object.entries(assistanceCounts)
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count);

  const categoryBreakdown = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const topicBreakdown = Object.entries(topicCounts)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const monthlyTrends = Object.entries(monthlyTrendMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  const orgInsights = organizations
    .filter((o) => o.approvalStatus === 'APPROVED')
    .map((o) => ({
      organizationId: o.id,
      name: o.name,
      city: o.city,
      serviceAvailability: o.serviceAvailability,
      ...(orgWorkloadMap[o.id] || { total: 0, active: 0, resolved: 0 }),
    }));

  const topService = topAssistance[0]?.service || 'N/A';
  const topCategory = categoryBreakdown[0]?.category || 'N/A';

  return {
    ethicsNotice: {
      humanReviewRequired: true,
      truthfulnessScoringUsed: false,
      individualRiskPredictionUsed: false,
      autoRejectionUsed: false,
      summary:
        'Aggregated, privacy-protected service-demand statistics only. Incident descriptions and survivor identities are excluded. AI is never used to judge report truthfulness, predict individual risk, or deny support.',
    },
    totals: {
      totalRequests: requests.length,
      pendingTriage: (statusCounts['SUBMITTED'] || 0) + (statusCounts['UNDER_REVIEW'] || 0),
      activeCases: (statusCounts['ASSIGNED'] || 0) + (statusCounts['IN_PROGRESS'] || 0),
      resolvedCases: (statusCounts['RESOLVED'] || 0) + (statusCounts['CLOSED'] || 0),
    },
    statisticalSummaries: [
      `Total aggregated support requests analyzed: ${requests.length}.`,
      `Most frequently requested service type: ${topService}.`,
      `Leading aggregated support category: ${topCategory.replace(/_/g, ' ')}.`,
      `Human-reviewed triage remains mandatory for every incoming support request.`,
    ],
    categoryBreakdown,
    statusBreakdown: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
    topAssistance,
    topicBreakdown,
    monthlyTrends,
    orgInsights,
  };
}
