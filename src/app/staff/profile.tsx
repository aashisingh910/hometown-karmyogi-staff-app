import { router } from 'expo-router';
import {
  Award,
  BookOpen,
  ChevronRight,
  HelpCircle,
  LogOut,
  ScrollText,
  Shield,
  Target,
} from 'lucide-react-native';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/auth.store';
import { COLORS, BorderRadius, Shadow, Spacing } from '@/constants/theme';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIconWrap, { backgroundColor: danger ? COLORS.error + '15' : COLORS.blueLight }]}>
        {icon}
      </View>
      <Text style={[styles.menuLabel, danger && { color: COLORS.error }]}>{label}</Text>
      <ChevronRight size={16} color={COLORS.gray} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  async function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login');
        },
      },
    ]);
  }

  const initials = user?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'PS';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header Banner */}
        <View style={styles.headerBanner}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.full_name ?? '—'}</Text>
          <Text style={styles.designation}>{user?.designation ?? 'Store Staff'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{user?.role?.replace(/_/g, ' ') ?? 'STORE STAFF'}</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={[styles.statsCard, Shadow.card]}>
          {[
            { label: 'Attendance', value: '91%' },
            { label: 'Target', value: '63%' },
            { label: 'Courses', value: '3/5' },
            { label: 'Certificates', value: '4' },
          ].map((s) => (
            <View key={s.label} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Employee Details */}
        <View style={[styles.card, Shadow.card]}>
          <Text style={styles.cardTitle}>Employee Details</Text>
          <InfoRow label="Employee Code" value={user?.employee_code ?? '—'} />
          <InfoRow label="Mobile" value={user?.mobile ?? '—'} />
          <InfoRow label="Department" value={user?.department ?? 'Furniture Sales'} />
          <InfoRow label="Store" value={user?.store_name ?? '—'} />
          <InfoRow label="Region" value={user?.region_id ?? 'West India'} />
          <InfoRow label="Joining Date" value={user?.date_of_joining ? new Date(user.date_of_joining).toDateString() : '—'} />
          <InfoRow label="Status" value={(user?.status ?? 'ACTIVE').toUpperCase()} />
        </View>

        {/* Quick Nav */}
        <View style={[styles.card, Shadow.card]}>
          <Text style={styles.cardTitle}>Quick Access</Text>
          <MenuItem icon={<BookOpen size={16} color={COLORS.blue} />} label="My Courses" onPress={() => router.push('/staff/courses')} />
          <MenuItem icon={<Award size={16} color={COLORS.warning} />} label="My Certificates" onPress={() => router.push('/staff/certificates')} />
          <MenuItem icon={<Target size={16} color={COLORS.orange} />} label="My Targets" onPress={() => router.push('/staff/targets')} />
          <MenuItem icon={<ScrollText size={16} color={COLORS.success} />} label="My Documents" onPress={() => router.push('/staff/documents')} />
        </View>

        {/* Settings */}
        <View style={[styles.card, Shadow.card]}>
          <Text style={styles.cardTitle}>Settings</Text>
          <MenuItem icon={<Shield size={16} color={COLORS.blue} />} label="Security & Privacy" onPress={() => {}} />
          <MenuItem icon={<HelpCircle size={16} color={COLORS.blue} />} label="Help & Support" onPress={() => {}} />
          <MenuItem icon={<LogOut size={16} color={COLORS.error} />} label="Logout" onPress={handleLogout} danger />
        </View>

        <Text style={styles.version}>Karmyogi Staff App v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingBottom: 40 },
  headerBanner: {
    alignItems: 'center',
    paddingTop: Spacing.four,
    paddingBottom: 48,
    backgroundColor: COLORS.blue,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  avatarText: { fontSize: 30, fontWeight: '900', color: COLORS.white },
  userName: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  designation: { fontSize: 13, color: COLORS.white + 'CC', marginTop: 2 },
  roleBadge: {
    backgroundColor: COLORS.orange,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
    marginTop: Spacing.two,
  },
  roleBadgeText: { color: COLORS.white, fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
  statsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BorderRadius.large,
    marginHorizontal: Spacing.three,
    marginTop: -24,
    padding: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center', gap: 4 },
  statValue: { fontSize: 20, fontWeight: '900', color: COLORS.blue },
  statLabel: { fontSize: 11, color: COLORS.gray },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BorderRadius.large,
    padding: Spacing.three,
    margin: Spacing.three,
    marginTop: Spacing.two,
    marginBottom: 0,
    gap: Spacing.one,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.blue, marginBottom: Spacing.one },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.one,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: { fontSize: 13, color: COLORS.gray },
  infoValue: { fontSize: 13, fontWeight: '600', color: COLORS.grayDark },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    gap: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 14, color: COLORS.grayDark },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.gray, marginTop: Spacing.three, marginBottom: Spacing.two },
});
