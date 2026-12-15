import { AlertTriangle, CheckCircle2, CloudRain, Sunrise, Sunset, Wind } from "lucide-react";
import { WeatherIcon, formatDay, formatHour } from "./weatherUtils.jsx";

export function FarmAdvisories({ advisories, daily }) {
  return (
    <section id="advisories" aria-labelledby="farm-advisories-title" className="scroll-mt-6 rounded-3xl border border-ink/10 bg-paper p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-emerald uppercase">Weather-linked guidance</p>
          <h2 id="farm-advisories-title" className="mt-1 text-xl font-semibold tracking-tight">Farm weather bulletin</h2>
        </div>
        <span className="rounded-full bg-emerald/10 px-3 py-1.5 text-xs font-semibold text-emerald">Next 24h</span>
      </div>

      <ul className="mt-5 space-y-3">
        {advisories.map((item) => {
          const isRoutine = item.level === "routine";
          const Icon = isRoutine ? CheckCircle2 : item.title.toLowerCase().includes("wind") ? Wind : item.title.toLowerCase().includes("rain") ? CloudRain : AlertTriangle;
          const tone = item.level === "attention" ? "bg-amber/15 text-amber" : "bg-emerald/10 text-emerald";
          return (
            <li key={item.title} className="flex gap-3 rounded-2xl border border-ink/8 bg-cream/60 p-4">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold leading-snug">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/60">{item.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/10 pt-4">
        <div className="flex items-center gap-2.5">
          <Sunrise className="size-4 text-emerald" aria-hidden="true" />
          <div><p className="text-xs text-ink/50">Sunrise</p><p className="mt-0.5 text-sm font-semibold">{formatHour(daily.sunrise?.[0])}</p></div>
        </div>
        <div className="flex items-center gap-2.5">
          <Sunset className="size-4 text-emerald" aria-hidden="true" />
          <div><p className="text-xs text-ink/50">Sunset</p><p className="mt-0.5 text-sm font-semibold">{formatHour(daily.sunset?.[0])}</p></div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-ink/50">Guidance uses regional weather only; it does not read pond sensors or replace farm protocols.</p>
    </section>
  );
}

export function DailyForecast({ daily }) {
  const values = daily.temperature_2m_max.map((high, index) => ({
    date: daily.time[index],
    code: daily.weather_code[index],
    high,
    low: daily.temperature_2m_min[index],
    rain: daily.precipitation_probability_max[index],
  }));
  const lowest = Math.min(...values.map((item) => item.low));
  const highest = Math.max(...values.map((item) => item.high));
  const span = Math.max(1, highest - lowest);

  return (
    <section aria-labelledby="daily-forecast-title" className="rounded-3xl border border-ink/10 bg-paper p-5 sm:p-6">
      <div>
        <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-emerald uppercase">The week ahead</p>
        <h2 id="daily-forecast-title" className="mt-1 text-xl font-semibold tracking-tight">7-day forecast</h2>
      </div>
      <div className="mt-4 divide-y divide-ink/8">
        {values.map((item, index) => {
          const left = ((item.low - lowest) / span) * 100;
          const width = Math.max(6, ((item.high - item.low) / span) * 100);
          return (
            <div key={item.date} className="grid grid-cols-[3.5rem_1.5rem_minmax(2.5rem,1fr)_3.75rem] items-center gap-2 py-3 first:pt-2 last:pb-1 sm:grid-cols-[4rem_1.75rem_minmax(3rem,1fr)_4rem_4rem] sm:gap-3">
              <span className="text-sm font-medium">{index === 0 ? "Today" : formatDay(item.date)}</span>
              <WeatherIcon code={item.code} className="size-5 text-emerald" />
              <div className="relative h-2 overflow-hidden rounded-full bg-ink/10" aria-label={`${Math.round(item.low)} to ${Math.round(item.high)} degrees Celsius`}>
                <span className="absolute top-0 h-full rounded-full bg-emerald" style={{ left: `${left}%`, width: `${width}%` }} />
              </div>
              <span className="text-right text-xs font-medium text-ink/55 sm:text-sm">
                {Math.round(item.low)}° <span className="text-ink">{Math.round(item.high)}°</span>
                <span className="mt-0.5 block text-[10px] text-ink/50 sm:hidden">{Math.round(item.rain ?? 0)}% rain</span>
              </span>
              <span className="hidden text-right text-xs text-ink/55 sm:block">{Math.round(item.rain ?? 0)}% rain</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3 text-xs text-ink/55 sm:hidden">
        <span>Rain chance shown per day</span>
        <CloudRain className="size-4 text-emerald" aria-hidden="true" />
      </div>
    </section>
  );
}
