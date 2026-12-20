import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GrupProvider, renk } from '../ortak';

export default function KokDuzen() {
  return (
    <GrupProvider>
      <View style={{ flex: 1, backgroundColor: renk.zemin }}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: renk.zemin },
          }}
        >
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </GrupProvider>
  );
}
