import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { renk } from '../../ortak';

// Emoji yok: aktif sekmenin üstünde sade bir çizgi var
function Isaret({ odakta }) {
  return (
    <View
      style={{
        width: 22,
        height: 4,
        borderRadius: 2,
        backgroundColor: odakta ? renk.vurguAcik : 'transparent',
      }}
    />
  );
}

export default function SekmeDuzeni() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: renk.vurguAcik,
        tabBarInactiveTintColor: renk.soluk,
        tabBarStyle: {
          backgroundColor: renk.zemin2,
          borderTopColor: renk.cizgi,
          borderTopWidth: 1,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 14, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Grup', tabBarIcon: ({ focused }) => <Isaret odakta={focused} /> }}
      />
      <Tabs.Screen
        name="skor"
        options={{ title: 'Skor', tabBarIcon: ({ focused }) => <Isaret odakta={focused} /> }}
      />
      <Tabs.Screen
        name="sans"
        options={{ title: 'Şans', tabBarIcon: ({ focused }) => <Isaret odakta={focused} /> }}
      />
      <Tabs.Screen
        name="cark"
        options={{ title: 'Çark', tabBarIcon: ({ focused }) => <Isaret odakta={focused} /> }}
      />
    </Tabs>
  );
}
