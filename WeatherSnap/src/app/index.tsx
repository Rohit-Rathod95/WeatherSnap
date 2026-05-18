import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWeatherStore } from '../store/weatherStore';
import type { City } from '../types';

const COLORS = {
  background: '#1a1a2e',
  card: '#16213e',
  accent: '#a8b545',
  primaryText: '#ffffff',
  secondaryText: '#888888',
  error: '#e05d5d',
};

export default function HomeScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const dropdownAnim = useRef(new Animated.Value(0)).current;

  const searchCities = useWeatherStore((state) => state.searchCities);
  const fetchWeather = useWeatherStore((state) => state.fetchWeather);
  const clearError = useWeatherStore((state) => state.clearError);
  const cities = useWeatherStore((state) => state.cities);
  const weather = useWeatherStore((state) => state.weather);
  const isLoadingCities = useWeatherStore((state) => state.isLoadingCities);
  const isLoadingWeather = useWeatherStore((state) => state.isLoadingWeather);
  const error = useWeatherStore((state) => state.error);

  const trimmedQuery = query.trim();
  const showDropdown = isFocused && trimmedQuery.length > 2 && (isLoadingCities || cities.length > 0);
  const dropdownHeight = isLoadingCities && cities.length === 0 ? 72 : Math.min(cities.length * 56, 240);

  useEffect(() => {
    Animated.timing(dropdownAnim, {
      toValue: showDropdown ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [dropdownAnim, showDropdown]);

  useEffect(() => {
    if (trimmedQuery.length <= 2) {
      clearError();
      return;
    }

    searchCities(trimmedQuery);
  }, [clearError, searchCities, trimmedQuery]);

  const handleSelectCity = async (city: City) => {
    setQuery('');
    setIsFocused(false);
    clearError();
    Keyboard.dismiss();
    await fetchWeather(city);
  };

  const handleCreateReport = () => {
    router.push('/create-report');
  };

  const dropdownStyle = {
    height: dropdownAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, dropdownHeight],
    }),
    opacity: dropdownAnim,
    transform: [
      {
        translateY: dropdownAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-10, 0],
        }),
      },
    ],
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headerRow}>
              <View style={styles.headerCopy}>
                <Text style={styles.title}>WeatherSnap</Text>
                <Text style={styles.subtitle}>Live weather reports and camera archive</Text>
              </View>

              <Pressable
                onPress={() => router.push('/saved-reports')}
                style={({ pressed }) => [styles.reportsButton, pressed && styles.pressed]}
              >
                <Text style={styles.reportsButtonText}>Reports</Text>
              </Pressable>
            </View>

            <View style={styles.searchCard}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Search city"
                placeholderTextColor={COLORS.secondaryText}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="search"
                style={styles.searchInput}
              />
              <Text style={styles.helperText}>Enter more than 2 letters to start city suggestions</Text>

              <Animated.View
                pointerEvents={showDropdown ? 'auto' : 'none'}
                style={[styles.dropdown, dropdownStyle]}
              >
                {isLoadingCities ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color={COLORS.accent} />
                    <Text style={styles.loadingText}>Searching cities...</Text>
                  </View>
                ) : (
                  cities.map((city) => (
                    <Pressable
                      key={city.id}
                      onPress={() => handleSelectCity(city)}
                      style={({ pressed }) => [styles.suggestionRow, pressed && styles.suggestionPressed]}
                    >
                      <Text style={styles.suggestionName}>{city.name}</Text>
                      <Text style={styles.suggestionCountry}>{city.country}</Text>
                    </Pressable>
                  ))
                )}
              </Animated.View>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {isLoadingWeather ? (
              <View style={styles.loadingWeatherCard}>
                <ActivityIndicator size="large" color={COLORS.accent} />
              </View>
            ) : weather ? (
              <View style={styles.resultCard}>
                <View style={styles.cityRow}>
                  <View style={styles.cityInfo}>
                    <Text style={styles.cityName} numberOfLines={1}>
                      {weather.city.name}
                    </Text>
                    <Text style={styles.cityCountry} numberOfLines={1}>
                      {weather.city.country}
                    </Text>
                  </View>
                  <Text style={styles.temperature}>{Math.round(weather.temperature)}°C</Text>
                </View>

                <Text style={styles.condition}>{weather.condition}</Text>

                <View style={styles.infoRow}>
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Humidity</Text>
                    <Text style={styles.infoValue}>{Math.round(weather.humidity)}%</Text>
                  </View>
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Wind</Text>
                    <Text style={styles.infoValue}>{Math.round(weather.windSpeed)} km/h</Text>
                  </View>
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Pressure</Text>
                    <Text style={styles.infoValue}>{Math.round(weather.pressure)} hPa</Text>
                  </View>
                </View>

                <Pressable
                  onPress={handleCreateReport}
                  style={({ pressed }) => [styles.createReportButton, pressed && styles.buttonPressed]}
                >
                  <Text style={styles.createReportButtonText}>Create Report</Text>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: COLORS.primaryText,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: COLORS.secondaryText,
    fontSize: 14,
    lineHeight: 20,
  },
  reportsButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(168, 181, 69, 0.08)',
  },
  reportsButtonText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  searchCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 12,
  },
  searchInput: {
    backgroundColor: '#10182f',
    color: COLORS.primaryText,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  helperText: {
    color: COLORS.secondaryText,
    fontSize: 13,
    lineHeight: 18,
  },
  dropdown: {
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: '#10182f',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 72,
    paddingHorizontal: 16,
  },
  loadingText: {
    color: COLORS.secondaryText,
    fontSize: 14,
  },
  suggestionRow: {
    height: 56,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  suggestionPressed: {
    backgroundColor: 'rgba(168, 181, 69, 0.12)',
  },
  suggestionName: {
    color: COLORS.primaryText,
    fontSize: 15,
    fontWeight: '700',
  },
  suggestionCountry: {
    color: COLORS.secondaryText,
    fontSize: 12,
    marginTop: 2,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: '600',
  },
  loadingWeatherCard: {
    minHeight: 180,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  resultCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 14,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cityInfo: {
    flex: 1,
    gap: 4,
  },
  cityName: {
    color: COLORS.primaryText,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  cityCountry: {
    color: COLORS.secondaryText,
    fontSize: 14,
    fontWeight: '600',
  },
  temperature: {
    color: COLORS.primaryText,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'right',
  },
  condition: {
    color: COLORS.secondaryText,
    fontSize: 15,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#10182f',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  infoLabel: {
    color: COLORS.secondaryText,
    fontSize: 12,
    fontWeight: '600',
  },
  infoValue: {
    color: COLORS.primaryText,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  createReportButton: {
    marginTop: 4,
    backgroundColor: COLORS.accent,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createReportButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
