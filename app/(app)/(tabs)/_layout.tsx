import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Colors, FontFamily, FontSize } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.borderMid,
        tabBarStyle: {
          borderTopColor: Colors.borderDark,
          borderTopWidth: 1,
          backgroundColor: Colors.white,
        },
        tabBarLabelStyle: {
          fontFamily: FontFamily.interSemiBold,
          fontSize: FontSize.xs,
        },
      }}
    >
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Oppskrifter',
          tabBarIcon: () => <Text style={{ fontSize: 18 }}>📖</Text>,
        }}
      />
      <Tabs.Screen
        name="week-plan"
        options={{
          title: 'Ukeplan',
          tabBarIcon: () => <Text style={{ fontSize: 18 }}>📅</Text>,
        }}
      />
      <Tabs.Screen
        name="household"
        options={{
          title: 'Husstand',
          tabBarIcon: () => <Text style={{ fontSize: 18 }}>👥</Text>,
        }}
      />
    </Tabs>
  );
}
