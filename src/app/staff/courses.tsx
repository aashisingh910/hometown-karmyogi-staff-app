import { Award, BookOpen, ChevronRight, Clock, PlayCircle } from 'lucide-react-native';
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { courseService } from '@/services/course.service';
import { useApi } from '@/hooks/useApi';
import type { Course } from '@/types/course.types';
import { COLORS, Spacing } from '@/constants/theme';

const STATUS_VARIANT = {
  completed: 'success' as const,
  in_progress: 'warning' as const,
  not_started: 'gray' as const,
};

function CourseDetail({ course, onBack }: { course: Course; onBack: () => void }) {
  const modules = course.modules ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title={course.title} showBack onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <AppCard style={styles.detailCard}>
          <View style={styles.metaRow}>
            <AppBadge
              label={course.difficulty_level}
              variant={course.difficulty_level === 'beginner' ? 'success' : course.difficulty_level === 'intermediate' ? 'warning' : 'error'}
              size="sm"
            />
            <View style={styles.metaItem}>
              <Clock size={13} color={COLORS.gray} />
              <Text style={styles.metaText}>{course.estimated_duration_minutes} min</Text>
            </View>
            {course.certificate_enabled && (
              <View style={styles.metaItem}>
                <Award size={13} color={COLORS.warning} />
                <Text style={[styles.metaText, { color: COLORS.warning }]}>Certificate</Text>
              </View>
            )}
          </View>
          <Text style={styles.catLabel}>{course.category}</Text>
          <Text style={styles.desc}>{course.description}</Text>
          <ProgressBar value={course.progress_percentage} showLabel />
          <Text style={styles.progressNote}>{course.progress_percentage}% Complete • Pass at {course.passing_score}%</Text>
        </AppCard>

        {modules.length > 0 && (
          <>
            <Text style={styles.sectionHeader}>Course Modules</Text>
            {modules.map((m) => (
              <AppCard key={m.id} style={styles.moduleCard}>
                <View style={styles.moduleHeader}>
                  <Text style={styles.moduleTitle}>{m.title}</Text>
                  <Text style={styles.moduleMeta}>{m.completed_lessons}/{m.total_lessons}</Text>
                </View>
                <ProgressBar value={m.total_lessons > 0 ? (m.completed_lessons / m.total_lessons) * 100 : 0} height={5} />
              </AppCard>
            ))}
          </>
        )}

        <AppButton
          label={course.status === 'completed' ? 'Review Course' : course.status === 'in_progress' ? 'Continue Learning' : 'Start Course'}
          onPress={() => {}}
          variant={course.status === 'completed' ? 'secondary' : 'primary'}
          icon={<PlayCircle size={18} color={COLORS.white} />}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

export default function CoursesScreen() {
  const { data, loading, error, refresh } = useApi(courseService.getMyCourses);
  const [selected, setSelected] = useState<Course | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const courses = data ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (selected) return <CourseDetail course={selected} onBack={() => setSelected(null)} />;

  if (loading && !refreshing) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Courses" />
      <LoadingState message="Loading courses..." />
    </SafeAreaView>
  );

  if (error && courses.length === 0) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Courses" />
      <ErrorState message={error} onRetry={refresh} />
    </SafeAreaView>
  );

  const completed = courses.filter((c) => c.status === 'completed').length;
  const inProgress = courses.filter((c) => c.status === 'in_progress').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="My Courses" subtitle={`${completed} done · ${inProgress} in progress`} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.orange]} />}>
        {courses.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <BookOpen size={48} color={COLORS.gray} />
            <Text style={styles.emptyTitle}>No Courses Assigned</Text>
            <Text style={styles.emptySubtitle}>Check back later for new learning material.</Text>
          </View>
        )}
        {courses.map((course) => (
          <AppCard key={course.id} style={styles.card} onPress={() => setSelected(course)}>
            <View style={styles.cardTop}>
              <Text style={styles.catLabel}>{course.category}</Text>
              <View style={styles.rightMeta}>
                <AppBadge
                  label={course.status === 'not_started' ? 'NEW' : course.status === 'in_progress' ? 'IN PROGRESS' : 'DONE'}
                  variant={STATUS_VARIANT[course.status]}
                  size="sm"
                />
                <ChevronRight size={16} color={COLORS.gray} />
              </View>
            </View>
            <Text style={styles.cardTitle}>{course.title}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>{course.description}</Text>
            <ProgressBar value={course.progress_percentage} height={6} />
            <View style={styles.cardFooter}>
              <Text style={styles.metaText}>{course.progress_percentage}% complete</Text>
              <View style={styles.metaItem}>
                <Clock size={12} color={COLORS.gray} />
                <Text style={styles.metaText}>{course.estimated_duration_minutes} min</Text>
              </View>
            </View>
          </AppCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  card: { gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rightMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  catLabel: { fontSize: 11, color: COLORS.orange, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.grayDark },
  cardDesc: { fontSize: 13, color: COLORS.gray, lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.gray },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailCard: { gap: Spacing.two },
  desc: { fontSize: 14, color: COLORS.grayDark, lineHeight: 22 },
  progressNote: { fontSize: 12, color: COLORS.gray },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.blue },
  moduleCard: { gap: 8 },
  moduleHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  moduleTitle: { fontSize: 14, fontWeight: '600', color: COLORS.grayDark, flex: 1 },
  moduleMeta: { fontSize: 12, color: COLORS.gray, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: Spacing.two },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.grayDark },
  emptySubtitle: { fontSize: 14, color: COLORS.gray, textAlign: 'center' },
});
