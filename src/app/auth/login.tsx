import { router } from 'expo-router';
import { Building2, Phone, ArrowRight } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authService } from '@/services/auth.service';
import { COLORS, BorderRadius, Shadow, Spacing } from '@/constants/theme';

export default function LoginScreen() {
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSendOtp() {
    if (mobile.length !== 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      await authService.sendOtp(mobile, '+91');
      router.push({ pathname: '/auth/verify-otp', params: { mobile, countryCode: '+91' } });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Blue header zone */}
          <View style={styles.headerZone}>
            <View style={styles.logoRow}>
              <View style={styles.logoCircle}>
                <Building2 size={32} color={COLORS.white} strokeWidth={2.5} />
              </View>
            </View>
            <Text style={styles.brandName}>HomeTown Staff</Text>
            <Text style={styles.tagline}>Karmyogi Workforce App</Text>
            <Text style={styles.tagline2}>Learn · Perform · Grow</Text>
          </View>

          {/* White card */}
          <View style={[styles.card, Shadow.strong]}>
            <Text style={styles.cardTitle}>Staff Login</Text>
            <Text style={styles.cardSubtitle}>Enter your registered mobile number to receive OTP</Text>

            <View style={styles.inputWrapper}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
              </View>
              <View style={styles.divider} />
              <Phone size={18} color={COLORS.orange} style={{ marginLeft: Spacing.two }} />
              <TextInput
                style={styles.input}
                placeholder="Mobile Number"
                placeholderTextColor={COLORS.gray}
                keyboardType="phone-pad"
                maxLength={10}
                value={mobile}
                onChangeText={setMobile}
              />
            </View>

            <TouchableOpacity
              style={[styles.sendBtn, loading && styles.btnDisabled]}
              onPress={handleSendOtp}
              disabled={loading}
              activeOpacity={0.85}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.sendBtnText}>Send OTP</Text>
                  <ArrowRight size={18} color={COLORS.white} />
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.hint}>OTP will be sent to your registered mobile number</Text>

            <View style={styles.securityRow}>
              <Text style={styles.securityText}>🔒 Secure login  •  Max 5 attempts/hr</Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>HomeTown India Pvt. Ltd.</Text>
            <Text style={styles.footerText}>Karmyogi Staff App v1.0.0</Text>
            <Text style={styles.footerLink}>Terms of Service  •  Privacy Policy</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.blue },
  kav: { flex: 1 },
  scroll: { flexGrow: 1 },
  headerZone: {
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    paddingTop: Spacing.five,
    paddingBottom: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  logoRow: { marginBottom: Spacing.three },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  brandName: { fontSize: 26, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  tagline2: { fontSize: 12, color: COLORS.orange, marginTop: 4, letterSpacing: 1.5, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -Spacing.four,
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: COLORS.blue },
  cardSubtitle: { fontSize: 14, color: COLORS.gray, marginTop: -Spacing.two },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
    borderRadius: BorderRadius.medium,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginTop: Spacing.one,
  },
  countryCode: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two + 4,
    backgroundColor: COLORS.beigeLight,
  },
  countryCodeText: { fontSize: 14, fontWeight: '700', color: COLORS.blue },
  divider: { width: 1, height: 28, backgroundColor: COLORS.border },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.black,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two + 4,
    fontWeight: '600',
  },
  sendBtn: {
    backgroundColor: COLORS.orange,
    borderRadius: BorderRadius.medium,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  btnDisabled: { opacity: 0.6 },
  sendBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  hint: { fontSize: 12, color: COLORS.gray, textAlign: 'center' },
  securityRow: {
    backgroundColor: COLORS.beigeLight,
    borderRadius: BorderRadius.small,
    padding: Spacing.two,
    alignItems: 'center',
  },
  securityText: { fontSize: 12, color: COLORS.brown, fontWeight: '500' },
  footer: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    paddingVertical: Spacing.three,
    gap: 4,
  },
  footerText: { fontSize: 11, color: COLORS.gray },
  footerLink: { fontSize: 11, color: COLORS.orange, fontWeight: '600' },
});
