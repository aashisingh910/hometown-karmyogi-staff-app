import { BarChart3, BookOpen, Home, MapPin, User } from 'lucide-react-native';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { COLORS, Spacing } from '@/constants/theme';

function TabIcon({
  focused,
  label,
  icon,
}: {
  focused: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <View style={styles.tabIcon}>
      {icon}
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function StaffLayout() {
  const activeColor = COLORS.orange;
  const inactiveColor = COLORS.gray;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Home"
              icon={<Home size={22} color={focused ? activeColor : inactiveColor} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Attendance"
              icon={<MapPin size={22} color={focused ? activeColor : inactiveColor} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Courses"
              icon={<BookOpen size={22} color={focused ? activeColor : inactiveColor} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="targets"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Targets"
              icon={<BarChart3 size={22} color={focused ? activeColor : inactiveColor} />}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="Profile"
              icon={<User size={22} color={focused ? activeColor : inactiveColor} />}
            />
          ),
        }}
      />
      <Tabs.Screen name="assignments" options={{ href: null }} />
      <Tabs.Screen name="quiz" options={{ href: null }} />
      <Tabs.Screen name="certificates" options={{ href: null }} />
      <Tabs.Screen name="documents" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 80 : 64,
    paddingTop: Spacing.one,
  },
  tabIcon: {
    alignItems: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    color: COLORS.gray,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: COLORS.orange,
    fontWeight: '700',
  },
});
