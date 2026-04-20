import { Tabs } from 'expo-router'
import { Text } from 'react-native'

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#289665',
      tabBarInactiveTintColor: '#7dcfa7',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopColor: '#e8f5ee',
        borderTopWidth: 1,
        height: 60,
        paddingBottom: 8,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Plantas',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🌿</Text>,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertas',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 22, color }}>🔔</Text>,
        }}
      />
    </Tabs>
  )
}
