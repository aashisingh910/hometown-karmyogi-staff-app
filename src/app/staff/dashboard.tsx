import { router } from 'expo-router';
import {
  BookOpen,
  Bell,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FileText,
  LogOut,
  MapPin,
  Target,
  Trophy,
} from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/auth.store';
import { COLORS, BorderRadius, Shadow, Spacing } from '@/constants/theme';

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  badge?: number;
}

function QuickActionCard({ icon, label, onPress, badge }: QuickActionProps) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.quickIconWrap}>
        {icon}
        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

interface KpiProps {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  icon: React.ReactNode;
  onPress?: () => void;
}

function KpiCard({ label, value, sub, color = COLORS.orange, icon, onPress }: KpiProps) {
  return (
    <TouchableOpacity style={[styles.kpiCard, Shadow.card]} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.kpiIconBox, { backgroundColor: color + '18' }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.kpiLabel}>{label}</Text>
        <Text style={[styles.kpiValue, { color }]}>{value}</Text>
        {sub ? <Text style={styles.kpiSub}>{sub}</Text> : null}
      </View>
      <ChevronRight size={16} color={COLORS.gray} />
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const { user, logout } = useAuthStore();

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  }

  function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/auth/login'); } },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Blue Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>{user?.full_name ?? 'Staff Member'}</Text>
            <Text style={styles.storeLine}>{user?.store_name}  •  {user?.designation}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerBtn} onPress={() => router.push('/staff/notifications')}>
              <Bell size={20} color={COLORS.white} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.headerBtn, { backgroundColor: COLORS.error + '33' }]} onPress={handleLogout}>
              <LogOut size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Attendance Status Banner */}
        <TouchableOpacity
          style={styles.attendanceBanner}
          onPress={() => router.push('/staff/attendance')}
          activeOpacity={0.85}>
          <View style={styles.attendanceBannerLeft}>
            <MapPin size={18} color={COLORS.orange} />
            <View>
              <Text style={styles.attendanceBannerTitle}>Attendance: Not Checked In</Text>
              <Text style={styles.attendanceBannerSub}>42m from {user?.store_name}</Text>
            </View>
          </View>
          <View style={styles.checkInBtn}>
            <Text style={styles.checkInBtnText}>Check In →</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* KPI Cards */}
        <Text style={styles.sectionHeader}>My Performance</Text>
        <KpiCard
          label="Monthly Target"
          value="₹2,85,000 / ₹4,50,000"
          sub="63% achieved"
          color={COLORS.orange}
          icon={<Target size={22} color={COLORS.orange} />}
          onPress={() => router.push('/staff/targets')}
        />
        <KpiCard
          label="Courses"
          value="3 completed, 2 pending"
          sub="Continue Sofa Selling Masterclass"
          color={COLORS.blue}
          icon={<BookOpen size={22} color={COLORS.blue} />}
          onPress={() => router.push('/staff/courses')}
        />
        <KpiCard
          label="Assignments"
          value="2 pending"
          sub="1 overdue — action needed"
          color={COLORS.error}
          icon={<ClipboardList size={22} color={COLORS.error} />}
          onPress={() => router.push('/staff/assignments')}
        />
        <KpiCard
          label="Certificates"
          value="4 earned"
          sub="Download your certificates"
          color={COLORS.success}
          icon={<Trophy size={22} color={COLORS.success} />}
          onPress={() => router.push('/staff/certificates')}
        />

        {/* Quick Actions */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          <QuickActionCard icon={<MapPin size={22} color={COLORS.orange} />} label="Attendance" onPress={() => router.push('/staff/attendance')} />
          <QuickActionCard icon={<ClipboardList size={22} color={COLORS.blue} />} label="Assignments" onPress={() => router.push('/staff/assignments')} badge={2} />
          <QuickActionCard icon={<BookOpen size={22} color={COLORS.brown} />} label="Courses" onPress={() => router.push('/staff/courses')} />
          <QuickActionCard icon={<CheckSquare size={22} color={COLORS.success} />} label="Quizzes" onPress={() => router.push('/staff/quiz')} badge={1} />
          <QuickActionCard icon={<Trophy size={22} color={COLORS.warning} />} label="Certificates" onPress={() => router.push('/staff/certificates')} />
          <QuickActionCard icon={<FileText size={22} color={COLORS.gray} />} label="Documents" onPress={() => router.push('/staff/documents')} />
        </View>

        {/* Pending Alerts */}
        <Text style={styles.sectionHeader}>Action Required</Text>
        <View style={[styles.alertCard, Shadow.card]}>
          {[
            { emoji: '🔴', text: 'Competitor Price Check PDF — overdue by 1 day' },
            { emoji: '🟡', text: '1 quiz pending: Sofa Sales Quiz' },
            { emoji: '🔵', text: 'Festive Display Setup photo due in 3 days' },
          ].map((item, i) => (
            <View key={i} style={styles.alertRow}>
              <Text style={styles.alertEmoji}>{item.emoji}</Text>
              <Text style={styles.alertText}>{item.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  header: {
    backgroundColor: COLORS.blue,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start' },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  userName: { fontSize: 22, fontWeight: '900', color: COLORS.white },
  storeLine: { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: Spacing.one },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
    borderWidth: 1.5,
    borderColor: COLORS.blue,
  },
  attendanceBanner: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: BorderRadius.medium,
    padding: Spacing.two,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  attendanceBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flex: 1 },
  attendanceBannerTitle: { fontSize: 13, fontWeight: '700', color: COLORS.white },
  attendanceBannerSub: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 1 },
  checkInBtn: {
    backgroundColor: COLORS.orange,
    borderRadius: BorderRadius.small,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  checkInBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  scroll: { flex: 1 },
  content: { padding: Spacing.three, paddingBottom: 40, gap: Spacing.two },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.blue, marginTop: Spacing.one, marginBottom: -Spacing.one },
  kpiCard: {
    backgroundColor: COLORS.white,
    borderRadius: BorderRadius.large,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  kpiIconBox: { width: 48, height: 48, borderRadius: BorderRadius.medium, alignItems: 'center', justifyContent: 'center' },
  kpiLabel: { fontSize: 12, color: COLORS.gray },
  kpiValue: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  kpiSub: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  quickCard: {
    width: '30%',
    backgroundColor: COLORS.white,
    borderRadius: BorderRadius.large,
    padding: Spacing.two,
    alignItems: 'center',
    gap: 6,
    ...Shadow.card,
  },
  quickIconWrap: { position: 'relative', width: 52, height: 52, borderRadius: BorderRadius.medium, backgroundColor: COLORS.beigeLight, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.error,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  quickLabel: { fontSize: 11, color: COLORS.grayDark, fontWeight: '600', textAlign: 'center' },
  alertCard: {
    backgroundColor: COLORS.white,
    borderRadius: BorderRadius.large,
    padding: Spacing.three,
    gap: Spacing.two,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.orange,
  },
  alertRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  alertEmoji: { fontSize: 14, marginTop: 1 },
  alertText: { flex: 1, fontSize: 13, color: COLORS.grayDark, lineHeight: 20 },
});
