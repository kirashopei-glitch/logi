import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from './src/screens/HomeScreen';
import { DetailScreen } from './src/screens/DetailScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

export type RootStackParamList = {
  Home: undefined;
  Detail: { id: number };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNav() {
  const { navTheme } = useTheme();

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'ダッシュボード' }} />
        <Stack.Screen name="Detail" component={DetailScreen} options={{ title: '詳細' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '設定' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppNav />
    </ThemeProvider>
  );
}

