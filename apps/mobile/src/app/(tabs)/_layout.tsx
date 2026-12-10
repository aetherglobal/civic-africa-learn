import { BookOpen01Icon, Home01Icon, UserIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { font, useColors } from '@/theme';

type IconData = typeof Home01Icon;

const tab = (title: string, icon: IconData) => ({
  title,
  tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => (
    <HugeiconsIcon icon={icon} size={size} color={String(color)} strokeWidth={1.8} />
  ),
});

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.background, borderTopColor: c.border },
        tabBarLabelStyle: { fontFamily: font },
      }}
    >
      <Tabs.Screen name="index" options={tab('Home', Home01Icon)} />
      <Tabs.Screen name="courses" options={tab('Courses', BookOpen01Icon)} />
      <Tabs.Screen name="profile" options={tab('Profile', UserIcon)} />
    </Tabs>
  );
}
