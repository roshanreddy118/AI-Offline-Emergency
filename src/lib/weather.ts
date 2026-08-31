import type { WeatherSnapshot } from "./types";

// Live weather snapshot via Open-Meteo (free, no API key). Shared by the pack
// assembly route and the standalone weather route (used for custom packs).
// On any failure we return an explicit stale placeholder rather than lying.

export async function fetchWeatherSnapshot(
  lat: number | null,
  lng: number | null
): Promise<WeatherSnapshot> {
  const location =
    lat != null && lng != null ? `${lat.toFixed(3)}, ${lng.toFixed(3)}` : "Unknown location";

  if (lat == null || lng == null) {
    return {
      capturedAt: new Date().toISOString(),
      location,
      tempC: null,
      condition: "No location provided at sync time",
      windKph: null,
      humidity: null,
      source: "none",
      stale: true,
    };
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`weather ${res.status}`);
    const data = await res.json();
    const c = data.current ?? {};
    return {
      capturedAt: new Date().toISOString(),
      location,
      tempC: typeof c.temperature_2m === "number" ? c.temperature_2m : null,
      condition: weatherCodeToText(c.weather_code),
      windKph: typeof c.wind_speed_10m === "number" ? c.wind_speed_10m : null,
      humidity: typeof c.relative_humidity_2m === "number" ? c.relative_humidity_2m : null,
      source: "open-meteo.com",
      stale: false,
    };
  } catch {
    return {
      capturedAt: new Date().toISOString(),
      location,
      tempC: null,
      condition: "Weather source unavailable at sync time",
      windKph: null,
      humidity: null,
      source: "open-meteo.com",
      stale: true,
    };
  }
}

function weatherCodeToText(code: unknown): string {
  const map: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    61: "Rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Snow",
    80: "Rain showers",
    95: "Thunderstorm",
  };
  return typeof code === "number" && map[code] ? map[code] : "Unknown";
}
