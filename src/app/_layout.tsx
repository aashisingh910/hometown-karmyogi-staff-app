import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '@/store/auth.store';
import { COLORS } from '@/constants/theme';

const KarmyogiTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.blue,
    background: COLORS.beige,
    card: COLORS.white,
    text: COLORS.grayDark,
    border: COLORS.border,
  },
};

export default function RootLayout() {
  const { is_authenticated, is_loading, restoreSession } = useAuthStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (!is_loading) {
      if (is_authenticated) {
        router.replace('/staff/dashboard');
      } else {
        router.replace('/auth/login');
      }
    }
  }, [is_loading, is_authenticated]);

  if (is_loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.blue }}>
        <ActivityIndicator size="large" color={COLORS.orange} />
      </View>
    );
  }

  return (
    <ThemeProvider value={KarmyogiTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/verify-otp" />
        <Stack.Screen name="staff" />
        <Stack.Screen name="index" />
        <Stack.Screen name="explore" />
      </Stack>
    </ThemeProvider>
  );
}
