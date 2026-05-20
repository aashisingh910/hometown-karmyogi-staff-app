import { TrendingUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppCard } from '@/components/ui/AppCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { targetService } from '@/services/target.service';
import { useApi } from '@/hooks/useApi';
import type { PeriodType, Target } from '@/types/target.types';
import { COLORS, BorderRadius, Shadow, Spacing } from '@/constants/theme';

const STATUS_COLORS: Record<string, string> = {
  not_started: COLORS.gray,
  in_progress: COLORS.warning,
  achieved: COLORS.success,
  missed: COLORS.error,
  exceeded: COLORS.blue,
};

function formatVal(unit: string, val: number): string {
  if (unit === '₹') {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
    return `₹${val}`;
  }
  if (unit === '%') return `${val}%`;
  return String(val);
}

function TargetCard({ target }: { target: Target }) {
  const statusColor = STATUS_COLORS[target.status] ?? COLORS.gray;
  const pct = target.achievement_percentage ?? Math.round((target.achieved_value / target.target_value) * 100);
  return (
    <AppCard style={styles.targetCard}>
      <View style={styles.targetHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.targetCategory}>{target.category}</Text>
          <Text style={styles.targetValues}>
            {formatVal(target.unit, target.achieved_value)} / {formatVal(target.unit, target.target_value)}
          </Text>
        </View>
        <View style={[styles.pctBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.pctText}>{pct}%</Text>
        </View>
      </View>
      <ProgressBar value={pct} height={8} />
      <Text style={[styles.statusLabel, { color: statusColor }]}>
        {target.status.replace(/_/g, ' ').toUpperCase()}
        {target.status === 'exceeded' ? ' 🎉' : ''}
      </Text>
    </AppCard>
  );
}

export default function TargetsScreen() {
  const [period, setPeriod] = useState<PeriodType>('monthly');
  const [refreshing, setRefreshing] = useState(false);

  const fetcher = () => {
    if (period === 'weekly') return targetService.getWeeklyTargets();
    if (period === 'yearly') return targetService.getYearlyTargets();
    return targetService.getMonthlyTargets();
  };

  const { data: targets, loading, error, refresh } = useApi(fetcher);

  const TABS: { key: PeriodType; label: string }[] = [
    { key: 'weekly', label: 'Weekly' },
    { key: 'monthly', label: 'Monthly' },
    { key: 'yearly', label: 'Yearly' },
  ];

  const safeTargets = targets ?? [];
  const overall = safeTargets.length
    ? Math.round(safeTargets.reduce((s, t) => s + (t.achievement_percentage ?? 0), 0) / safeTargets.length)
    : 0;
  const overallColor = overall >= 100 ? COLORS.success : overall >= 70 ? COLORS.warning : overall >= 40 ? COLORS.orange : COLORS.error;

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading && !refreshing) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Targets" subtitle="Performance Overview" />
      <LoadingState message="Loading targets..." />
    </SafeAreaView>
  );

  if (error && !safeTargets.length) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Targets" subtitle="Performance Overview" />
      <ErrorState message={error} onRetry={refresh} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Targets" subtitle="Performance Overview" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.orange]} />}>
        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, period === tab.key && styles.tabActive]}
              onPress={() => setPeriod(tab.key)}
              activeOpacity={0.8}>
              <Text style={[styles.tabText, period === tab.key && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {safeTargets.length > 0 && (
          <AppCard style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={[styles.summaryIcon, { backgroundColor: COLORS.orange + '20' }]}>
                <TrendingUp size={24} color={COLORS.orange} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryLabel}>Overall Achievement</Text>
                <Text style={styles.summaryPeriod}>{period.charAt(0).toUpperCase() + period.slice(1)} • {safeTargets.length} targets</Text>
              </View>
              <Text style={[styles.summaryPct, { color: overallColor }]}>{overall}%</Text>
            </View>
            <ProgressBar value={overall} height={10} color={overallColor} showLabel />
          </AppCard>
        )}

        {safeTargets.length > 0 && <Text style={styles.sectionHeader}>Category Breakdown</Text>}
        {safeTargets.map((t) => <TargetCard key={t.id} target={t} />)}

        {safeTargets.length === 0 && !loading && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No targets found for this period.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: BorderRadius.pill, padding: 4, ...Shadow.card },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: BorderRadius.pill },
  tabActive: { backgroundColor: COLORS.orange },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.gray },
  tabTextActive: { color: COLORS.white, fontWeight: '700' },
  summaryCard: { gap: Spacing.two },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  summaryIcon: { width: 48, height: 48, borderRadius: BorderRadius.medium, alignItems: 'center', justifyContent: 'center' },
  summaryLabel: { fontSize: 15, fontWeight: '700', color: COLORS.blue },
  summaryPeriod: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  summaryPct: { fontSize: 32, fontWeight: '900' },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.blue },
  targetCard: { gap: Spacing.one },
  targetHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  targetCategory: { fontSize: 14, fontWeight: '700', color: COLORS.grayDark },
  targetValues: { fontSize: 13, color: COLORS.gray, marginTop: 2 },
  pctBadge: { borderRadius: BorderRadius.pill, paddingHorizontal: Spacing.two, paddingVertical: 4, minWidth: 52, alignItems: 'center' },
  pctText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  statusLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, color: COLORS.gray },
});
