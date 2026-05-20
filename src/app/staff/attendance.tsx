import * as Location from 'expo-location';
import { CheckCircle, Clock, History, MapPin, RefreshCw, XCircle } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppBadge } from '@/components/ui/AppBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { attendanceService, type TodayAttendance } from '@/services/attendance.service';
import type { AttendanceRecord } from '@/types/attendance.types';
import { COLORS, BorderRadius, Spacing } from '@/constants/theme';

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const p1 = (lat1 * Math.PI) / 180, p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180, dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type Phase = 'idle' | 'locating' | 'ready' | 'checked_in' | 'checked_out';

export default function AttendanceScreen() {
  const [today, setToday] = useState<TodayAttendance | null>(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [phase, setPhase] = useState<Phase>('idle');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    loadToday();
  }, []);

  async function loadToday() {
    setTodayLoading(true);
    try {
      const data = await attendanceService.getToday();
      setToday(data);
      if (data.checked_in && data.checked_out) {
        setCheckInTime(data.check_in_time ? formatTime(data.check_in_time) : null);
        setCheckOutTime(data.check_out_time ? formatTime(data.check_out_time) : null);
        setPhase('checked_out');
      } else if (data.checked_in) {
        setCheckInTime(data.check_in_time ? formatTime(data.check_in_time) : null);
        setPhase('checked_in');
      } else {
        setPhase('idle');
      }
    } catch {
      setPhase('idle');
    } finally {
      setTodayLoading(false);
    }
  }

  function formatTime(isoOrTime: string): string {
    if (isoOrTime.includes('T') || isoOrTime.includes('-')) {
      return new Date(isoOrTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
    return isoOrTime;
  }

  async function fetchLocation() {
    setPhase('locating');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to mark attendance.');
        setPhase(today?.checked_in ? 'checked_in' : 'idle');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation(loc);
      if (today?.store) {
        const d = haversine(loc.coords.latitude, loc.coords.longitude, today.store.latitude, today.store.longitude);
        setDistance(Math.round(d));
      }
      setPhase(today?.checked_in && !today.checked_out ? 'checked_in' : 'ready');
    } catch {
      Alert.alert('Error', 'Failed to get location. Please try again.');
      setPhase(today?.checked_in ? 'checked_in' : 'idle');
    }
  }

  async function handleCheckIn() {
    if (!location) { await fetchLocation(); return; }
    if (!today?.store) {
      Alert.alert('Error', 'No store assigned. Contact your manager.');
      return;
    }
    setSubmitting(true);
    try {
      const record = await attendanceService.checkIn({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy ?? undefined,
        device_id: 'app',
      });
      const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setCheckInTime(now);
      setPhase('checked_in');
      Alert.alert('Checked In', `You checked in at ${now}. Have a great day at ${today.store.name}!`);
    } catch (err) {
      Alert.alert('Check-in Failed', err instanceof Error ? err.message : 'Could not check in. Make sure you are near your store.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckOut() {
    if (!location) {
      Alert.alert('Location Required', 'Please enable location before checking out.');
      fetchLocation();
      return;
    }
    setSubmitting(true);
    try {
      await attendanceService.checkOut({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy ?? undefined,
      });
      const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setCheckOutTime(now);
      setPhase('checked_out');
      Alert.alert('Checked Out', `You checked out at ${now}. See you tomorrow!`);
    } catch (err) {
      Alert.alert('Check-out Failed', err instanceof Error ? err.message : 'Could not check out. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleHistory() {
    const next = !showHistory;
    setShowHistory(next);
    if (next && history.length === 0) {
      setHistoryLoading(true);
      try {
        const data = await attendanceService.getHistory();
        setHistory(data);
      } catch {}
      setHistoryLoading(false);
    }
  }

  const store = today?.store;
  const isInside = distance !== null && store ? distance <= store.geofence_radius_meters : false;

  if (todayLoading) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Attendance" subtitle={new Date().toDateString()} />
      <LoadingState message="Loading attendance..." />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="Attendance"
        subtitle={new Date().toDateString()}
        rightAction={
          <TouchableOpacity style={styles.historyBtn} onPress={toggleHistory}>
            <History size={20} color={COLORS.white} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Store Info */}
        <AppCard style={styles.storeCard}>
          <View style={styles.storeRow}>
            <View style={[styles.storeIcon, { backgroundColor: COLORS.blueLight }]}>
              <MapPin size={20} color={COLORS.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.storeName}>{store?.name ?? 'Store not assigned'}</Text>
              <Text style={styles.storeAddress}>{store?.address ?? 'Contact your manager to assign a store'}</Text>
            </View>
          </View>
          {store && (
            <View style={styles.geofenceInfo}>
              <Text style={styles.geofenceLabel}>Geofence Radius</Text>
              <AppBadge label={`${store.geofence_radius_meters}m`} variant="blue" size="sm" />
            </View>
          )}
        </AppCard>

        {/* Location Status */}
        <AppCard style={styles.locationCard}>
          <Text style={styles.cardTitle}>Your Location</Text>
          {phase === 'idle' && (
            <AppButton label="Enable Location" onPress={fetchLocation} icon={<MapPin size={16} color={COLORS.white} />} />
          )}
          {phase === 'locating' && (
            <View style={styles.locatingRow}>
              <ActivityIndicator color={COLORS.orange} />
              <Text style={styles.locatingText}>Getting your location...</Text>
            </View>
          )}
          {(phase === 'ready' || phase === 'checked_in' || phase === 'checked_out') && distance !== null && store && (
            <View style={styles.locationInfo}>
              <View style={[styles.geofenceBadge, { backgroundColor: isInside ? COLORS.success : COLORS.error }]}>
                {isInside ? <CheckCircle size={16} color={COLORS.white} /> : <XCircle size={16} color={COLORS.white} />}
                <Text style={styles.geofenceBadgeText}>
                  {isInside ? 'Inside Geofence' : 'Outside Geofence'}
                </Text>
              </View>
              <Text style={styles.distanceText}>
                {distance}m from {store.name}
                {isInside ? '  ✓ Check-in allowed' : `  ✗ Must be within ${store.geofence_radius_meters}m`}
              </Text>
              {location && (
                <Text style={styles.coordsText}>
                  {location.coords.latitude.toFixed(5)}, {location.coords.longitude.toFixed(5)}
                </Text>
              )}
              <TouchableOpacity style={styles.refreshBtn} onPress={fetchLocation}>
                <RefreshCw size={14} color={COLORS.blue} />
                <Text style={styles.refreshText}>Refresh Location</Text>
              </TouchableOpacity>
            </View>
          )}
        </AppCard>

        {/* Check-in/out Status */}
        <AppCard style={styles.statusCard}>
          <Text style={styles.cardTitle}>Today's Status</Text>
          <View style={styles.timeRow}>
            <View style={styles.timeItem}>
              <Clock size={20} color={checkInTime ? COLORS.success : COLORS.gray} />
              <Text style={styles.timeLabel}>Check-in</Text>
              <Text style={[styles.timeValue, { color: checkInTime ? COLORS.success : COLORS.gray }]}>
                {checkInTime ?? '—'}
              </Text>
            </View>
            <View style={styles.timeSep} />
            <View style={styles.timeItem}>
              <Clock size={20} color={checkOutTime ? COLORS.orange : COLORS.gray} />
              <Text style={styles.timeLabel}>Check-out</Text>
              <Text style={[styles.timeValue, { color: checkOutTime ? COLORS.orange : COLORS.gray }]}>
                {checkOutTime ?? '—'}
              </Text>
            </View>
          </View>

          {phase === 'checked_out' ? (
            <View style={styles.completedBanner}>
              <CheckCircle size={20} color={COLORS.success} />
              <Text style={styles.completedText}>Attendance Marked for Today</Text>
            </View>
          ) : phase === 'checked_in' ? (
            <AppButton
              label={location ? 'Check Out' : 'Enable Location & Check Out'}
              onPress={location ? handleCheckOut : fetchLocation}
              loading={submitting}
              variant="secondary"
            />
          ) : (
            <AppButton
              label={phase === 'idle' ? 'Enable Location First' : 'Check In'}
              onPress={phase === 'ready' ? handleCheckIn : fetchLocation}
              loading={submitting || phase === 'locating'}
              disabled={!store}
            />
          )}
        </AppCard>

        {/* History */}
        {showHistory && (
          <>
            <Text style={styles.sectionHeader}>Recent Attendance</Text>
            {historyLoading && <ActivityIndicator color={COLORS.orange} style={{ marginTop: 16 }} />}
            {!historyLoading && history.length === 0 && (
              <Text style={styles.historyEmpty}>No attendance records found.</Text>
            )}
            {history.map((day) => (
              <AppCard key={day.id} style={styles.historyCard}>
                <View style={styles.historyRow}>
                  <View>
                    <Text style={styles.historyDate}>{new Date(day.date).toDateString()}</Text>
                    {day.check_in_time && (
                      <Text style={styles.historyTimes}>
                        In: {day.check_in_time}  •  Out: {day.check_out_time ?? '—'}
                      </Text>
                    )}
                    {day.check_in_distance_meters !== null && (
                      <Text style={styles.historyMeta}>{day.check_in_distance_meters}m from store</Text>
                    )}
                  </View>
                  <AppBadge
                    label={day.status}
                    variant={day.status === 'present' ? 'success' : day.status === 'late' ? 'warning' : 'error'}
                    size="sm"
                  />
                </View>
              </AppCard>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  storeCard: { gap: Spacing.two },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  storeIcon: { width: 44, height: 44, borderRadius: BorderRadius.medium, alignItems: 'center', justifyContent: 'center' },
  storeName: { fontSize: 15, fontWeight: '700', color: COLORS.blue },
  storeAddress: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  geofenceInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.two, borderTopWidth: 1, borderTopColor: COLORS.border },
  geofenceLabel: { fontSize: 13, color: COLORS.gray },
  locationCard: { gap: Spacing.two },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.blue },
  locatingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  locatingText: { fontSize: 14, color: COLORS.gray },
  locationInfo: { gap: Spacing.two },
  geofenceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: BorderRadius.pill, paddingHorizontal: Spacing.two, paddingVertical: 5 },
  geofenceBadgeText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  distanceText: { fontSize: 13, color: COLORS.grayDark, lineHeight: 20 },
  coordsText: { fontSize: 11, color: COLORS.gray, fontFamily: 'monospace' },
  refreshBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  refreshText: { fontSize: 13, color: COLORS.blue, fontWeight: '600' },
  historyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  statusCard: { gap: Spacing.three },
  timeRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  timeItem: { alignItems: 'center', gap: 6 },
  timeSep: { width: 1, height: 50, backgroundColor: COLORS.border },
  timeLabel: { fontSize: 12, color: COLORS.gray },
  timeValue: { fontSize: 18, fontWeight: '800' },
  completedBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, backgroundColor: COLORS.success + '15', borderRadius: BorderRadius.medium, padding: Spacing.two },
  completedText: { color: COLORS.success, fontWeight: '700', fontSize: 14 },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.blue },
  historyCard: {},
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  historyDate: { fontSize: 14, fontWeight: '700', color: COLORS.grayDark },
  historyTimes: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  historyMeta: { fontSize: 11, color: COLORS.gray, marginTop: 1 },
  historyEmpty: { fontSize: 13, color: COLORS.gray, textAlign: 'center', paddingVertical: 16 },
});
