import React, { useState } from "react";
import {
  Search,
  MapPin,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  Sun,
  Droplets,
  Wind,
  Gauge,
  Loader2,
} from "lucide-react";

const Weather = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Weather code ko icon aur text me convert karne ke liye
  const getWeatherInfo = (code) => {
    if (code === 0) {
      return {
        text: "Clear Sky",
        icon: Sun,
      };
    }

    if (code === 1 || code === 2) {
      return {
        text: "Partly Cloudy",
        icon: CloudSun,
      };
    }

    if (code === 3) {
      return {
        text: "Cloudy",
        icon: Cloud,
      };
    }

    if ([45, 48].includes(code)) {
      return {
        text: "Foggy",
        icon: Cloud,
      };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
      return {
        text: "Drizzle",
        icon: CloudRain,
      };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
      return {
        text: "Rainy",
        icon: CloudRain,
      };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      return {
        text: "Snowy",
        icon: Cloud,
      };
    }

    if ([95, 96, 99].includes(code)) {
      return {
        text: "Thunderstorm",
        icon: CloudLightning,
      };
    }

    return {
      text: "Unknown",
      icon: Cloud,
    };
  };

  // Search Weather
  const searchWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // --------------------------------
      // STEP 1: City -> Latitude Longitude
      // --------------------------------

      const locationResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city,
        )}&count=1&language=en&format=json`,
      );

      if (!locationResponse.ok) {
        throw new Error("Unable to find city");
      }

      const locationData = await locationResponse.json();

      if (!locationData.results || locationData.results.length === 0) {
        setError("City not found. Please enter a valid city name.");
        setLoading(false);
        return;
      }

      const location = locationData.results[0];

      // --------------------------------
      // STEP 2: Get Weather
      // --------------------------------

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure&hourly=temperature_2m,weather_code&forecast_days=1&timezone=auto`,
      );

      if (!weatherResponse.ok) {
        throw new Error("Unable to fetch weather");
      }

      const weatherData = await weatherResponse.json();

      // --------------------------------
      // Hourly forecast
      // --------------------------------

      const currentHour = new Date().getHours();

      const hourlyForecast = [];

      for (let i = 0; i < 4; i++) {
        const index = currentHour + i;

        if (index < weatherData.hourly.time.length) {
          hourlyForecast.push({
            time:
              i === 0
                ? "Now"
                : new Date(weatherData.hourly.time[index]).toLocaleTimeString(
                    [],
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  ),

            temperature: Math.round(weatherData.hourly.temperature_2m[index]),

            weatherCode: weatherData.hourly.weather_code[index],
          });
        }
      }

      setWeather({
        city: location.name,
        country: location.country,
        temperature: Math.round(weatherData.current.temperature_2m),
        feelsLike: Math.round(weatherData.current.apparent_temperature),
        humidity: weatherData.current.relative_humidity_2m,
        wind: Math.round(weatherData.current.wind_speed_10m),
        pressure: Math.round(weatherData.current.surface_pressure),
        weatherCode: weatherData.current.weather_code,
        hourly: hourlyForecast,
      });
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      searchWeather();
    }
  };

  // Current weather icon
  const CurrentIcon = weather
    ? getWeatherInfo(weather.weatherCode).icon
    : CloudSun;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
      {/* Background Glow */}

      <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[140px]" />

      <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[140px]" />

      <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-3xl">
          {/* Header */}

          <div className="mb-8 text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-5 py-2">
              <CloudSun size={18} className="text-cyan-300" />

              <span className="text-xs font-semibold tracking-[0.25em] text-cyan-300">
                WEATHER NOW
              </span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
              Weather
              <span className="ml-3 bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Forecast
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-400">
              Check real-time weather conditions, temperature and forecast for
              any city around the world.
            </p>
          </div>

          {/* Main Card */}

          <div className="rounded-[32px] border border-white/10 bg-white/[0.04] p-3 shadow-2xl backdrop-blur-2xl">
            {/* Search */}

            <div className="flex flex-col gap-3 rounded-[25px] border border-white/5 bg-[#080d1c] p-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600"
                />

                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search city..."
                  className="h-14 w-full rounded-2xl border border-white/5 bg-white/[0.04] pl-14 pr-5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/40 focus:bg-white/[0.07]"
                />
              </div>

              <button
                onClick={searchWeather}
                disabled={loading}
                className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-8 font-bold text-[#04101c] shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Search
                  </>
                )}
              </button>
            </div>

            {/* Error */}

            {error && (
              <div className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Weather */}

            {weather && (
              <div className="mt-3 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#111a30] to-[#080d1c]">
                {/* Current Weather */}

                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/* Left */}

                  <div className="p-7 sm:p-10">
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin size={16} className="text-cyan-400" />

                      <span className="text-sm">
                        {weather.city}, {weather.country}
                      </span>
                    </div>

                    <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                      Current Weather
                    </p>

                    <div className="mt-3 flex items-end">
                      <span className="text-7xl font-extrabold tracking-tighter sm:text-8xl">
                        {weather.temperature}°
                      </span>

                      <span className="mb-4 ml-3 text-sm text-slate-400">
                        Celsius
                      </span>
                    </div>

                    <p className="mt-2 text-xl font-semibold">
                      {getWeatherInfo(weather.weatherCode).text}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Feels like {weather.feelsLike}°C
                    </p>
                  </div>

                  {/* Weather Image/Icon */}

                  <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden">
                    <div className="absolute h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/5 bg-white/[0.03]">
                      <CurrentIcon
                        size={170}
                        strokeWidth={1.2}
                        className="text-cyan-300 drop-shadow-[0_0_30px_rgba(34,211,238,0.35)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Stats */}

                <div className="grid grid-cols-3 border-t border-white/10">
                  <div className="border-r border-white/10 p-5 text-center">
                    <Droplets size={22} className="mx-auto text-cyan-400" />

                    <p className="mt-2 text-xs text-slate-500">Humidity</p>

                    <p className="mt-1 font-semibold">{weather.humidity}%</p>
                  </div>

                  <div className="border-r border-white/10 p-5 text-center">
                    <Wind size={22} className="mx-auto text-blue-400" />

                    <p className="mt-2 text-xs text-slate-500">Wind</p>

                    <p className="mt-1 font-semibold">{weather.wind} km/h</p>
                  </div>

                  <div className="p-5 text-center">
                    <Gauge size={22} className="mx-auto text-purple-400" />

                    <p className="mt-2 text-xs text-slate-500">Pressure</p>

                    <p className="mt-1 font-semibold">{weather.pressure} hPa</p>
                  </div>
                </div>
              </div>
            )}

            {/* Initial Screen */}

            {!weather && !loading && !error && (
              <div className="mt-3 rounded-[28px] border border-white/10 bg-gradient-to-br from-[#111a30] to-[#080d1c] px-6 py-16 text-center">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-cyan-400/5">
                  <CloudSun
                    size={85}
                    strokeWidth={1}
                    className="text-cyan-300"
                  />
                </div>

                <h2 className="mt-6 text-xl font-semibold">
                  Search for a city
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Enter any city name above to see live weather information.
                </p>
              </div>
            )}

            {/* Hourly Forecast */}

            {weather && (
              <div className="mt-3 rounded-[28px] border border-white/10 bg-[#080d1c] p-5">
                <div className="mb-5">
                  <p className="text-xs font-semibold tracking-[0.2em] text-slate-500">
                    HOURLY FORECAST
                  </p>

                  <h3 className="mt-1 text-lg font-semibold">
                    Today's Weather
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {weather.hourly.map((item) => {
                    const Icon = getWeatherInfo(item.weatherCode).icon;

                    return (
                      <div
                        key={item.time}
                        className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-center transition hover:-translate-y-1 hover:bg-white/[0.06]"
                      >
                        <p className="text-xs text-slate-500">{item.time}</p>

                        <Icon
                          size={38}
                          strokeWidth={1.5}
                          className="mx-auto my-4 text-cyan-300"
                        />

                        <p className="text-lg font-bold">{item.temperature}°</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">
            SkyCast • Live Weather Forecast
          </p>
        </div>
      </div>
    </div>
  );
};

export default Weather;
