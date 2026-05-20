import { router } from 'expo-router';
import { AlertTriangle, ChevronRight, Clock, Send, Upload } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { assignmentService } from '@/services/assignment.service';
import { useApi } from '@/hooks/useApi';
import type { Assignment, AssignmentStatus, Priority } from '@/types/assignment.types';
import { COLORS, BorderRadius, Spacing } from '@/constants/theme';

const PRIORITY_BADGE: Record<Priority, 'error' | 'warning' | 'blue' | 'gray'> = {
  urgent: 'error',
  high: 'warning',
  medium: 'blue',
  low: 'gray',
};

const STATUS_BADGE: Record<AssignmentStatus, 'error' | 'warning' | 'success' | 'blue' | 'gray' | 'orange' | 'brown'> = {
  overdue: 'error',
  in_progress: 'warning',
  assigned: 'blue',
  submitted: 'orange',
  under_review: 'brown',
  approved: 'success',
  rejected: 'error',
  resubmission_required: 'warning',
};

export default function AssignmentsScreen() {
  const { data: rawAssignments, loading, error, refresh } = useApi(assignmentService.getMyAssignments);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    if (rawAssignments) setAssignments(rawAssignments);
  }, [rawAssignments]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  async function submitAssignment(id: string) {
    if (!submission.trim()) {
      Alert.alert('Required', 'Please add a note before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      await assignmentService.submitAssignment(id, { comment: submission });
      setAssignments((prev) => prev.map((a) => a.id === id ? { ...a, status: 'submitted' as AssignmentStatus } : a));
      setSelected(null);
      setSubmission('');
      Alert.alert('Submitted', 'Your assignment has been submitted for review.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to submit assignment.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !refreshing && assignments.length === 0) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Assignments" />
      <LoadingState message="Loading assignments..." />
    </SafeAreaView>
  );

  if (error && assignments.length === 0) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Assignments" />
      <ErrorState message={error} onRetry={refresh} />
    </SafeAreaView>
  );

  if (selected) {
    const canSubmit = ['assigned', 'in_progress', 'resubmission_required'].includes(selected.status);
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <AppHeader title={selected.title} showBack onBack={() => setSelected(null)} />
        <ScrollView contentContainerStyle={styles.content}>
          <AppCard style={styles.detailCard}>
            <View style={styles.badgeRow}>
              <AppBadge label={selected.priority} variant={PRIORITY_BADGE[selected.priority]} />
              <AppBadge label={selected.status.replace(/_/g, ' ')} variant={STATUS_BADGE[selected.status]} />
            </View>
            <Text style={styles.detailTitle}>{selected.title}</Text>
            <View style={styles.metaItem}>
              <Clock size={14} color={COLORS.gray} />
              <Text style={styles.metaText}>Due: {new Date(selected.due_date).toDateString()}</Text>
            </View>
            <View style={styles.metaItem}>
              <AlertTriangle size={14} color={COLORS.gray} />
              <Text style={styles.metaText}>Assigned by: {selected.assigned_by_name}</Text>
            </View>
            <Text style={styles.descLabel}>Instructions</Text>
            <Text style={styles.desc}>{selected.description}</Text>
          </AppCard>

          {canSubmit && (
            <AppCard style={styles.submitCard}>
              <Text style={styles.submitTitle}>Submit Response</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Describe your work, add notes, or explain your submission..."
                placeholderTextColor={COLORS.gray}
                multiline
                numberOfLines={5}
                value={submission}
                onChangeText={setSubmission}
                textAlignVertical="top"
              />
              <View style={styles.actionRow}>
                <AppButton
                  label="Upload File"
                  onPress={() => router.push('/staff/documents')}
                  variant="outline"
                  fullWidth={false}
                  size="sm"
                  icon={<Upload size={14} color={COLORS.orange} />}
                />
                <AppButton
                  label="Submit"
                  onPress={() => submitAssignment(selected.id)}
                  loading={submitting}
                  fullWidth={false}
                  size="sm"
                  icon={<Send size={14} color={COLORS.white} />}
                />
              </View>
            </AppCard>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Assignments" subtitle={`${assignments.length} total`} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.orange]} />}>
        {assignments.length === 0 ? (
          <EmptyState icon="📋" title="No Assignments" subtitle="You have no assignments right now." />
        ) : (
          assignments.map((item) => (
            <AppCard key={item.id} style={styles.card} onPress={() => setSelected(item)}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <AppBadge label={item.priority} variant={PRIORITY_BADGE[item.priority]} size="sm" />
                  <AppBadge label={item.status.replace(/_/g, ' ')} variant={STATUS_BADGE[item.status]} size="sm" />
                </View>
                <ChevronRight size={16} color={COLORS.gray} />
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
              <View style={styles.metaItem}>
                <Clock size={13} color={COLORS.gray} />
                <Text style={styles.metaText}>Due {new Date(item.due_date).toDateString()}</Text>
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  card: { gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badgeRow: { flexDirection: 'row', gap: Spacing.one },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.grayDark },
  cardDesc: { fontSize: 13, color: COLORS.gray, lineHeight: 18 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, color: COLORS.gray },
  detailCard: { gap: Spacing.two },
  detailTitle: { fontSize: 18, fontWeight: '800', color: COLORS.blue },
  descLabel: { fontSize: 13, fontWeight: '700', color: COLORS.grayDark },
  desc: { fontSize: 14, color: COLORS.grayDark, lineHeight: 22 },
  submitCard: { gap: Spacing.two },
  submitTitle: { fontSize: 15, fontWeight: '700', color: COLORS.blue },
  textArea: {
    backgroundColor: COLORS.grayLight,
    borderRadius: BorderRadius.medium,
    padding: Spacing.two,
    fontSize: 14,
    color: COLORS.black,
    minHeight: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionRow: { flexDirection: 'row', gap: Spacing.two, justifyContent: 'flex-end' },
});
