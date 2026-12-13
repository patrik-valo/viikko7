
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Keyboard,
} from 'react-native';

type WeatherData = {
  temperature: number;
  windspeed: number;
  weathercode: number;
};

type GeoData = {
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    country: string;
  }[];
};

const getWeatherDescription = (code: number): string => {
  if (code === 0) return 'Selkeää ☀️';
  if (code <= 2) return 'Puolipilvistä 🌤️';
  if (code === 3) return 'Pilvistä ☁️';
  if (code <= 48) return 'Sumua 🌫️';
  if (code <= 57) return 'Tihkusadetta 🌦️';
  if (code <= 67) return 'Vesisadetta 🌧️';
  if (code <= 77) return 'Lumisadetta ❄️';
  if (code <= 82) return 'Sadekuuroja 🌧️';
  if (code <= 86) return 'Lumikuuroja 🌨️';
  if (code >= 95) return 'Ukkosta ⛈️';
  return 'Tuntematon sää';
};

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [cityName, setCityName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchWeather = async () => {
    if (!city.trim()) {
      setError('Kirjoita kaupungin nimi.');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError('');
    setWeather(null);

    try {
      // AI-generated code: Open-Meteo API is used to retrieve weather data.
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=fi&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error('Kaupungin haku epäonnistui.');
      }

      const geoData: GeoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Kaupunkia ei löytynyt.');
      }

      const location = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code`
      );

      if (!weatherResponse.ok) {
        throw new Error('Säätietojen hakeminen epäonnistui.');
      }

      const weatherData = await weatherResponse.json();

      setWeather({
        temperature: weatherData.current.temperature_2m,
        windspeed: weatherData.current.wind_speed_10m,
        weathercode: weatherData.current.weather_code,
      });

      setCityName(`${location.name}, ${location.country}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Jokin meni pieleen. Yritä uudelleen.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sääsovellus ☀️</Text>
      <Text style={styles.subtitle}>
        Hae ajankohtainen sää kaupungin mukaan
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Kirjoita kaupungin nimi"
        placeholderTextColor="#888"
        value={city}
        onChangeText={setCity}
        onSubmitEditing={searchWeather}
      />

      <TouchableOpacity style={styles.button} onPress={searchWeather}>
        <Text style={styles.buttonText}>Hae säätiedot</Text>
      </TouchableOpacity>

      {loading && (
        <ActivityIndicator size="large" color="#ffffff" />
      )}

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {weather && (
        <View style={styles.weatherCard}>
          <Text style={styles.city}>{cityName}</Text>

          <Text style={styles.temperature}>
            {weather.temperature} °C
          </Text>

          <Text style={styles.description}>
            {getWeatherDescription(weather.weathercode)}
          </Text>

          <Text style={styles.wind}>
            Tuulen nopeus: {weather.windspeed} km/h
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#17365D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#dce6f1',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#ffffff',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 15,
    color: '#222222',
  },
  button: {
    backgroundColor: '#F4B183',
    padding: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 25,
  },
  buttonText: {
    color: '#17365D',
    fontSize: 17,
    fontWeight: 'bold',
  },
  weatherCard: {
    backgroundColor: '#ffffff',
    width: '100%',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
  },
  city: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#17365D',
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#17365D',
    marginVertical: 15,
  },
  description: {
    fontSize: 22,
    color: '#333333',
    marginBottom: 15,
  },
  wind: {
    fontSize: 17,
    color: '#333333',
  },
  error: {
    color: '#ffcccc',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
});
