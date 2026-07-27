import axios from 'axios';

const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

export interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  uvi: number;
  visibility: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
}

export interface ForecastData {
  dt: number;
  temp: number;
  description: string;
  icon: string;
  pop: number; // Probability of precipitation
}

function estimateUVI(lat: number, clouds: number, weatherDescription: string, sunrise: number, sunset: number): number {
  const now = Date.now() / 1000;
  if (now < sunrise || now > sunset) {
    return 0; // Night time
  }
  
  // Calculate how close we are to solar noon (midpoint of sunrise and sunset)
  const solarNoon = (sunrise + sunset) / 2;
  const dayLength = sunset - sunrise;
  const timeFromNoon = Math.abs(now - solarNoon);
  
  // Normalize time from noon (0 at noon, 1 at sunrise/sunset)
  const timeFactor = Math.max(0, 1 - (timeFromNoon / (dayLength / 2)));
  
  // Maximum UV index at equator is around 12-15 depending on season.
  const absLat = Math.abs(lat);
  let baseUV = 12;
  if (absLat < 20) {
    baseUV = 12;
  } else if (absLat < 40) {
    baseUV = 8;
  } else {
    baseUV = 4;
  }
  
  // Estimate based on time factor (peak at noon)
  let estimatedUV = baseUV * Math.sin(timeFactor * Math.PI / 2);
  
  // Cloud cover reduction
  const cloudFactor = 1 - (clouds / 100) * 0.7; // reduces UV by up to 70%
  estimatedUV *= cloudFactor;
  
  // Add some description-based adjustments
  const desc = weatherDescription.toLowerCase();
  if (desc.includes('rain') || desc.includes('thunderstorm') || desc.includes('drizzle') || desc.includes('shower')) {
    estimatedUV *= 0.3; // rain blocks a lot of UV
  }
  
  return parseFloat(Math.max(0, estimatedUV).toFixed(1));
}

export const fetchWeather = async (lat: number, lon: number) => {
  if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'placeholder-openweather-api-key') {
    // Return dummy data if no key is provided
    return getDummyWeatherData();
  }

  try {
    // OneCall API provides current, minutely, hourly, and daily in one call.
    // Note: OneCall 3.0 requires a subscription, but standard weather/forecast are free.
    // Using standard endpoints for free tier compatibility.
    
    const [currentRes, forecastRes] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`),
      axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`)
    ]);

    const current = currentRes.data;

    let uvi = 0;
    try {
      const uviRes = await axios.get(`https://api.openweathermap.org/data/2.5/uvi?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}`);
      if (uviRes.data && typeof uviRes.data.value === 'number') {
        uvi = Math.round(uviRes.data.value);
      } else {
        uvi = Math.round(estimateUVI(lat, current.clouds?.all || 0, current.weather[0].description, current.sys.sunrise, current.sys.sunset));
      }
    } catch (e) {
      console.warn("UVI API error, estimating UV index:", e);
      uvi = Math.round(estimateUVI(lat, current.clouds?.all || 0, current.weather[0].description, current.sys.sunrise, current.sys.sunset));
    }

    // Ensure we don't display 0 UV during peak sunlight hours
    if (uvi === 0) {
      const now = Date.now() / 1000;
      if (now > current.sys.sunrise && now < current.sys.sunset) {
        uvi = Math.round(estimateUVI(lat, current.clouds?.all || 0, current.weather[0].description, current.sys.sunrise, current.sys.sunset));
      }
    }

    const weatherData: WeatherData = {
      temp: Math.round(current.main.temp),
      feels_like: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      wind_speed: current.wind.speed,
      uvi: uvi,
      visibility: current.visibility,
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
    };

    const hourlyForecast: ForecastData[] = forecastRes.data.list.slice(0, 8).map((item: any) => ({
      dt: item.dt,
      temp: Math.round(item.main.temp),
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      pop: Math.round((item.pop || 0) * 100),
    }));

    return { current: weatherData, hourly: hourlyForecast };
  } catch (error) {
    console.error("Error fetching weather:", error);
    return getDummyWeatherData(); // Fallback to dummy data on failure
  }
};

const getDummyWeatherData = () => {
  return {
    current: {
      temp: 28,
      feels_like: 31,
      humidity: 65,
      wind_speed: 12,
      uvi: 6,
      visibility: 10000,
      description: 'partly cloudy',
      icon: '02d',
      sunrise: Date.now() / 1000 - 10000,
      sunset: Date.now() / 1000 + 30000,
    },
    hourly: Array.from({ length: 8 }).map((_, i) => ({
      dt: Date.now() / 1000 + (i * 3600),
      temp: 28 + (i % 3 === 0 ? 1 : 0),
      description: 'clear sky',
      icon: '01d',
      pop: i === 2 ? 80 : 10,
    }))
  };
};

export const generateFarmingInsights = (weather: WeatherData, pop: number) => {
  const insights = [];

  // Irrigation Advisory
  const desc = weather.description.toLowerCase();
  const isRaining = desc.includes('rain') || desc.includes('drizzle') || desc.includes('thunderstorm') || desc.includes('shower');

  if (isRaining || pop > 60) {
    insights.push({ 
      type: 'irrigation', 
      title: 'Skip Irrigation', 
      description: 'Rain detected or high chance of rain today. Save water and skip manual irrigation.', 
      color: 'bg-blue-100 text-blue-700' 
    });
  } else if (weather.temp > 35 && weather.humidity < 45) {
    insights.push({ 
      type: 'irrigation', 
      title: 'Heavy Irrigation Needed', 
      description: `High heat (${weather.temp}°C) and low humidity (${weather.humidity}%). Ensure deep irrigation to prevent crop wilting.`, 
      color: 'bg-red-100 text-red-700' 
    });
  } else if (weather.temp > 30) {
    insights.push({ 
      type: 'irrigation', 
      title: 'Moderate to Heavy Irrigation', 
      description: `Warm weather (${weather.temp}°C). Irrigate early in the morning or late evening to minimize evaporation.`, 
      color: 'bg-orange-100 text-orange-700' 
    });
  } else if (weather.humidity > 85) {
    insights.push({ 
      type: 'irrigation', 
      title: 'Reduced Irrigation', 
      description: `High air humidity (${weather.humidity}%). Reduce watering frequency to prevent root decay or fungal diseases.`, 
      color: 'bg-teal-100 text-teal-700' 
    });
  } else if (weather.temp < 15) {
    insights.push({ 
      type: 'irrigation', 
      title: 'Light Irrigation', 
      description: `Cool temperatures (${weather.temp}°C). Transpiration rates are low. Keep watering minimal to protect soil warmth.`, 
      color: 'bg-indigo-100 text-indigo-700' 
    });
  } else {
    insights.push({ 
      type: 'irrigation', 
      title: 'Standard Irrigation', 
      description: 'Conditions are optimal (20-30°C, moderate humidity). Maintain regular watering schedule.', 
      color: 'bg-green-100 text-green-700' 
    });
  }

  // Crop Warnings
  if (weather.wind_speed > 30) {
    insights.push({ type: 'warning', title: 'Strong Winds', description: 'Protect tall crops and secure equipment.', color: 'bg-orange-100 text-orange-700' });
  }
  
  if (weather.temp < 10) {
    insights.push({ type: 'warning', title: 'Frost Risk', description: 'Temperature dropping. Cover sensitive crops overnight.', color: 'bg-indigo-100 text-indigo-700' });
  }

  return insights;
};
