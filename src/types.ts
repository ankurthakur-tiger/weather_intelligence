export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  admin1?: string;
  country?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  humidity: number;
  apparentTemperature: number;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  windDirection: number;
}

export interface DailyWeather {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  windSpeedMax: number;
}

export interface WeatherData {
  city: CityResult;
  current: CurrentWeather;
  forecast: DailyWeather[];
  history: DailyWeather[];
}

export interface WeatherAlert {
  id: string;
  type: 'temp' | 'wind' | 'precip' | 'info';
  severity: 'low' | 'medium' | 'high';
  title: string;
  message: string;
}

export interface ActivityScore {
  activity: string;
  category: 'sports' | 'leisure' | 'chores';
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  reason: string;
  score: number; // 0 to 100
}
