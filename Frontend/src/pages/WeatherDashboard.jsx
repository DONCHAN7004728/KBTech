import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { AlertTriangle, Check, CloudSun, RefreshCw, Share2 } from "lucide-react";
import DashboardHeader from "../components/dashboard/DashboardHeader.jsx";
import CurrentConditions from "../components/dashboard/CurrentConditions.jsx";
import ForecastChart from "../components/dashboard/ForecastChart.jsx";
import { DailyForecast, FarmAdvisories } from "../components/dashboard/ForecastPanels.jsx";
import { weatherDescription } from "../components/dashboard/weatherUtils.jsx";

const DEFAULT_LOCATION = {
  name: "Kolkata",
  admin1: "West Bengal",
  country: "India",
  latitude: 22.5726,
  longitude: 88.3639,
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather service is temporarily unavailable.");
  return response.json();
};

function buildForecastUrl(location) {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    timezone: "auto",
    forecast_days: "7",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index",
    hourly: "temperature_2m,precipitation_probability,precipitation,relative_humidity_2m,wind_speed_10m,weather_code,uv_index",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max",
  });
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
}

function getHourlyWindow(forecast) {
  const hourly = forecast.hourly;
  const currentIndex = hourly.time.findIndex((time) => time >= forecast.current.time);
  const start = currentIndex < 0 ? 0 : currentIndex;
  return hourly.time.slice(start, start + 24).map((time, index) => {
    const position = start + index;
    return {
      time,
      temperature: hourly.temperature_2m[position],
      precipitationProbability: hourly.precipitation_probability[position],
      precipitation: hourly.precipitation[position],
      windSpeed: hourly.wind_speed_10m[position],
      weatherCode: hourly.weather_code[position],
      uvIndex: hourly.uv_index[position],
    };
  });
}

function buildAdvisories(hourly, forecast) {
  const rainfall = hourly.reduce((total, item) => total + (item.precipitation || 0), 0);
  const peakWind = Math.max(0, ...hourly.map((item) => item.windSpeed || 0));
  const peakUv = Math.max(0, ...hourly.map((item) => item.uvIndex || 0));
  const items = [];

  if (rainfall >= 15) {
    items.push({
      level: "attention",
      title: "Heavy rainfall in the 24-hour outlook",
      detail: "Check drainage paths and pond overflow channels before the rain arrives.",
    });
  }
  if (peakWind >= 30) {
    items.push({
      level: "attention",
      title: "Gusty conditions are possible",
      detail: "Secure lightweight covers, nets and floating equipment around the farm.",
    });
  }
  if (peakUv >= 8) {
    items.push({
      level: "watch",
      title: "High UV during daytime hours",
      detail: "Plan exposed outdoor work for early morning or later in the afternoon.",
    });
  }
  if (forecast.daily.temperature_2m_max[0] >= 35) {
    items.push({
      level: "watch",
      title: "Hot afternoon conditions expected",
      detail: "Review shade and water-management routines for your farm's species and setup.",
    });
  }
  if (items.length === 0) {
    items.push({
      level: "routine",
      title: "No major weather disruption expected",
      detail: "The next 24 hours look suitable for routine checks. Continue monitoring your pond readings.",
    });
  }

  return { items, rainfall, peakWind };
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function LoadingPanel() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.45fr_0.85fr]" aria-live="polite" aria-label="Loading weather forecast">
      {["conditions", "bulletin", "hourly", "daily"].map((item) => (
        <div key={item} className="min-h-48 animate-pulse rounded-3xl border border-ink/10 bg-paper" />
      ))}
    </div>
  );
}

export default function WeatherDashboard() {
  useEffect(() => {
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousTitle = document.title;
    const previousDescription = descriptionMeta?.content;
    const previousTheme = themeMeta?.content;

    document.title = "KBTech | Farm Weather Dashboard";
    descriptionMeta?.setAttribute("content", "Live regional weather, 24-hour outlooks, 7-day forecasts and weather-linked farm guidance from KBTech.");
    themeMeta?.setAttribute("content", "#f3f1ea");

    return () => {
      document.title = previousTitle;
      if (previousDescription) descriptionMeta?.setAttribute("content", previousDescription);
      if (previousTheme) themeMeta?.setAttribute("content", previousTheme);
    };
  }, []);

  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [copyState, setCopyState] = useState("ready");
  const forecastUrl = useMemo(() => buildForecastUrl(location), [location]);
  const { data, error, isLoading, mutate, isValidating } = useSWR(forecastUrl, fetchJson, {
    refreshInterval: 15 * 60 * 1000,
    revalidateOnFocus: false,
  });

  const hourly = useMemo(() => (data ? getHourlyWindow(data) : []), [data]);
  const advisories = useMemo(() => (data ? buildAdvisories(hourly, data) : null), [data, hourly]);
  const locationLabel = [location.name, location.admin1, location.country].filter(Boolean).join(", ");
  const currentDate = new Date();
  const currentTime = data?.current?.time?.slice(11, 16);

  const changeLocation = (nextLocation) => {
    setLocation(nextLocation);
    setCopyState("ready");
  };

  const shareBulletin = async () => {
    if (!data || !advisories) return;
    const condition = `${Math.round(data.current.temperature_2m)}°C, ${weatherDescription(data.current.weather_code)}`;
    const message = [
      `KBTech farm weather bulletin — ${locationLabel}`,
      `${formatDate(currentDate)} · ${condition}`,
      `24-hour rainfall outlook: ${advisories.rainfall.toFixed(1)} mm`,
      ...advisories.items.map((item) => `${item.title}: ${item.detail}`),
      "Forecast source: Open-Meteo. Check on-site pond readings before making operational decisions.",
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: "KBTech farm weather bulletin", text: message });
      } else {
        await navigator.clipboard.writeText(message);
      }
      setCopyState("shared");
    } catch (shareError) {
      if (shareError.name !== "AbortError") setCopyState("failed");
    }
  };

  return (
    <div className="weather-dashboard min-h-dvh bg-cream text-ink">
      <DashboardHeader location={location} onLocationChange={changeLocation} />

      <main id="overview" className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-emerald uppercase">Farm weather intelligence</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{getGreeting()}, farm team</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/60 sm:text-base">
              Regional conditions and forecast signals to help plan your aquaculture day.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-ink/10 bg-paper px-4 py-2 text-ink/70">{formatDate(currentDate)}</span>
            {data && (
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-2 text-ink/60">
                <span className="size-2 rounded-full bg-emerald" aria-hidden="true" />
                Updated {currentTime}
              </span>
            )}
          </div>
        </div>

        {isLoading && <LoadingPanel />}

        {error && !data && (
          <div role="alert" className="flex flex-col items-start gap-4 rounded-3xl border border-amber/35 bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">The forecast could not be loaded</h2>
                <p className="mt-1 text-sm text-ink/60">Check your connection and try again. No sample weather data is being shown.</p>
              </div>
            </div>
            <button type="button" onClick={() => mutate()} className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-emerald">
              <RefreshCw className="size-4" aria-hidden="true" /> Retry forecast
            </button>
          </div>
        )}

        {data && advisories && (
          <>
            <div className="grid gap-5 lg:grid-cols-[1.45fr_0.85fr]">
              <CurrentConditions current={data.current} daily={data.daily} locationLabel={locationLabel} rainChance={Math.max(0, ...hourly.map((item) => item.precipitationProbability || 0))} />
              <FarmAdvisories advisories={advisories.items} daily={data.daily} />
            </div>

            <div id="forecast" className="mt-5 grid scroll-mt-6 gap-5 xl:grid-cols-[1.35fr_0.85fr]">
              <ForecastChart hourly={hourly} locationLabel={locationLabel} />
              <DailyForecast daily={data.daily} />
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-ink/10 bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
                  <CloudSun className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold">Forecast, not pond telemetry</p>
                  <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink/60">
                    Weather-based guidance is regional. Confirm water temperature, dissolved oxygen and other pond conditions with your own on-site instruments.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={shareBulletin}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-ink/15 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-emerald hover:text-emerald"
                aria-live="polite"
              >
                {copyState === "shared" ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
                {copyState === "shared" ? "Bulletin shared" : copyState === "failed" ? "Share unavailable" : "Share bulletin"}
              </button>
            </div>
          </>
        )}

        {isValidating && !isLoading && (
          <p className="sr-only" aria-live="polite">Updating the weather forecast.</p>
        )}
      </main>

      <footer className="border-t border-ink/10 px-4 py-5 text-center text-xs leading-relaxed text-ink/50 sm:px-6">
        Forecast data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="font-semibold text-emerald underline-offset-4 hover:underline">Open-Meteo</a>
        <span aria-hidden="true"> · </span>
        Use local measurements and farm protocols for operational decisions.
      </footer>
    </div>
  );
}
