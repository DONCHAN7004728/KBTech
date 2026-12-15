import { Droplets, Gauge, Sun, Wind } from "lucide-react";
import { WeatherIcon, formatHour, weatherDescription } from "./weatherUtils.jsx";

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-2xl border border-cream/10 bg-cream/5 px-4 py-3.5">
      <div className="flex items-center gap-2 text-xs text-cream/55">
        <Icon className="size-4 text-cream/80" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 text-lg font-semibold tracking-tight">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-cream/50">{detail}</p>}
    </div>
  );
}

export default function CurrentConditions({ current, daily, locationLabel, rainChance }) {
  const todaySunrise = formatHour(daily.sunrise?.[0]);
  const todaySunset = formatHour(daily.sunset?.[0]);
  const uv = Math.round(current.uv_index ?? daily.uv_index_max?.[0] ?? 0);

  return (
    <section aria-labelledby="current-conditions-title" className="rounded-3xl bg-ink p-5 text-cream shadow-[0_22px_60px_-34px_rgba(7,17,14,0.6)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-cream/55 uppercase">Current conditions</p>
          <h2 id="current-conditions-title" className="mt-1 text-sm font-medium text-cream/80">{locationLabel}</h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/20 px-3 py-1.5 text-xs font-medium text-cream">
          <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" /> Regional weather
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 sm:gap-6">
          <WeatherIcon code={current.weather_code} isDay={current.is_day === 1} className="size-14 shrink-0 text-cream/80 sm:size-16" />
          <div>
            <div className="flex items-start leading-none">
              <span className="text-6xl font-semibold tracking-[-0.07em] sm:text-7xl">{Math.round(current.temperature_2m)}</span>
              <span className="ml-1 mt-1 text-2xl font-medium text-cream/65">°C</span>
            </div>
            <p className="mt-2 text-sm text-cream/70">{weatherDescription(current.weather_code)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cream/60 sm:justify-end">
          <span className="inline-flex items-center gap-2"><Gauge className="size-4 text-cream/80" aria-hidden="true" /> Feels like {Math.round(current.apparent_temperature)}°C</span>
          <span className="inline-flex items-center gap-2"><Sun className="size-4 text-cream/80" aria-hidden="true" /> UV {uv}</span>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Metric icon={Droplets} label="Humidity" value={`${Math.round(current.relative_humidity_2m)}%`} />
        <Metric icon={Wind} label="Wind" value={`${Math.round(current.wind_speed_10m)} km/h`} detail={`${Math.round(current.wind_direction_10m)}° direction`} />
        <Metric icon={Droplets} label="Rain chance" value={`${Math.round(rainChance)}%`} detail="Next 24 hours" />
        <Metric icon={Sun} label="Pressure" value={`${Math.round(current.surface_pressure)} hPa`} detail={todaySunrise && todaySunset ? `Sunrise ${todaySunrise} · Sunset ${todaySunset}` : undefined} />
      </div>
    </section>
  );
}
