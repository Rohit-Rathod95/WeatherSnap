import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1a1a2e',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        contentStyle: {
          backgroundColor: '#1a1a2e',
        },
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'WeatherSnap',
          headerShown: false,
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="create-report"
        options={{
          title: 'Create Report',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="camera"
        options={{
          title: 'Take Photo',
          presentation: 'fullScreenModal',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="saved-reports"
        options={{
          title: 'Saved Reports',
        }}
      />
    </Stack>
  );
}
