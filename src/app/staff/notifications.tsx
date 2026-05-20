import { Bell, CheckCheck, Clock, BookOpen, FileText, Award, Target, CheckCircle } from 'lucide-react-native';
import React, { useState, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { notificationService, type AppNotification } from '@/services/notification.service';
import { useApi } from '@/hooks/useApi';
import { COLORS, BorderRadius, Shadow, Spacing } from '@/constants/theme';

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  assignment: { icon: <FileText size={18} color={COLORS.orange} />, color: COLORS.orange + '20' },
  course: { icon: <BookOpen size={18} color={COLORS.blue} />, color: COLORS.blueLight },
  certificate: { icon: <Award size={18} color={COLORS.warning} />, color: COLORS.warning + '20' },
  target: { icon: <Target size={18} color={COLORS.success} />, color: COLORS.success + '20' },
  attendance: { icon: <CheckCircle size={18} color={COLORS.success} />, color: COLORS.success + '20' },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsScreen() {
  const { data, loading, error, refresh } = useApi(notificationService.getMyNotifications);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Sync data from hook into local state for optimistic updates
  React.useEffect(() => {
    if (data) setNotifications(data);
  }, [data]);

  async function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await notificationService.markAllRead().catch(() => {});
  }

  async function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    await notificationService.markRead(id).catch(() => {});
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const fresh = await notificationService.getMyNotifications();
      setNotifications(fresh);
    } catch {}
    setRefreshing(false);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading && !refreshing) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Notifications" />
      <LoadingState message="Loading notifications..." />
    </SafeAreaView>
  );

  if (error && notifications.length === 0) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Notifications" />
      <ErrorState message={error} onRetry={refresh} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        rightAction={
          unreadCount > 0 ? (
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
              <CheckCheck size={16} color={COLORS.white} />
              <Text style={styles.markAllText}>All Read</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.orange]} />}>
        {notifications.length === 0 && (
          <View style={styles.emptyState}>
            <Bell size={48} color={COLORS.gray} />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        )}
        {notifications.map((notif) => {
          const config = TYPE_CONFIG[notif.type] ?? { icon: <Bell size={18} color={COLORS.gray} />, color: COLORS.grayLight };
          return (
            <TouchableOpacity
              key={notif.id}
              style={[styles.notifCard, Shadow.card, !notif.read && styles.notifUnread]}
              onPress={() => markRead(notif.id)}
              activeOpacity={0.8}>
              <View style={[styles.notifIcon, { backgroundColor: config.color }]}>{config.icon}</View>
              <View style={styles.notifBody}>
                <View style={styles.notifTop}>
                  <Text style={[styles.notifTitle, !notif.read && styles.notifTitleUnread]}>{notif.title}</Text>
                  <Text style={styles.notifTime}>{timeAgo(notif.created_at)}</Text>
                </View>
                <Text style={styles.notifMsg} numberOfLines={2}>{notif.message}</Text>
                {!notif.read && <View style={styles.unreadDot} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  markAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: BorderRadius.pill, paddingHorizontal: Spacing.two, paddingVertical: 5 },
  markAllText: { fontSize: 12, color: COLORS.white, fontWeight: '600' },
  notifCard: { backgroundColor: COLORS.white, borderRadius: BorderRadius.large, padding: Spacing.three, flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
  notifUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.orange },
  notifIcon: { width: 42, height: 42, borderRadius: BorderRadius.medium, alignItems: 'center', justifyContent: 'center' },
  notifBody: { flex: 1, gap: 4 },
  notifTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  notifTitle: { fontSize: 14, fontWeight: '600', color: COLORS.grayDark, flex: 1 },
  notifTitleUnread: { fontWeight: '800', color: COLORS.blue },
  notifTime: { fontSize: 11, color: COLORS.gray },
  notifMsg: { fontSize: 13, color: COLORS.gray, lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.orange, alignSelf: 'flex-end' },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: Spacing.two },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.grayDark },
  emptySubtitle: { fontSize: 14, color: COLORS.gray },
});
