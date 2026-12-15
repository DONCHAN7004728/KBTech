import { useMemo } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatHour } from "./weatherUtils.jsx";

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const temperature = payload.find((item) => item.dataKey === "temperature")?.value;
  const rain = payload.find((item) => item.dataKey === "precipitationProbability")?.value;

  return (
    <div className="rounded-xl border border-ink/10 bg-paper px-3 py-2.5 text-sm shadow-xl">
      <p className="font-semibold">{label}</p>
      <p className="mt-1 text-emerald">Temperature: {Math.round(temperature)}°C</p>
      <p className="text-amber">Rain chance: {Math.round(rain)}%</p>
    </div>
  );
}

export default function ForecastChart({ hourly, locationLabel }) {
  const chartData = useMemo(
    () => hourly.map((item) => ({ ...item, label: formatHour(item.time) })),
    [hourly],
  );

  return (
    <section aria-labelledby="hourly-forecast-title" className="rounded-3xl border border-ink/10 bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-emerald uppercase">Plan the next day</p>
          <h2 id="hourly-forecast-title" className="mt-1 text-xl font-semibold tracking-tight">24-hour forecast</h2>
          <p className="mt-1 text-sm text-ink/55">Temperature and rain probability · {locationLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink/60" aria-label="Chart legend">
          <span className="inline-flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-emerald" /> Temperature</span>
          <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-sm bg-amber" /> Rain chance</span>
        </div>
      </div>

      <figure className="mt-5" aria-label="Hourly temperature and precipitation probability chart">
        <div className="h-60 w-full min-w-0 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(7,17,14,0.08)" strokeDasharray="3 5" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} interval={5} tick={{ fill: "rgba(7,17,14,0.55)", fontSize: 11 }} dy={8} />
              <YAxis yAxisId="temperature" axisLine={false} tickLine={false} tick={{ fill: "rgba(7,17,14,0.55)", fontSize: 11 }} tickFormatter={(value) => `${Math.round(value)}°`} width={42} domain={["dataMin - 2", "dataMax + 2"]} />
              <YAxis yAxisId="rain" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "rgba(7,17,14,0.45)", fontSize: 10 }} tickFormatter={(value) => `${value}%`} width={34} domain={[0, 100]} ticks={[0, 50, 100]} />
              <Tooltip content={<ForecastTooltip />} />
              <Bar yAxisId="rain" dataKey="precipitationProbability" name="Rain chance" fill="var(--chart-2)" fillOpacity={0.72} barSize={7} radius={[4, 4, 0, 0]} />
              <Area yAxisId="temperature" type="monotone" dataKey="temperature" name="Temperature" stroke="var(--chart-1)" strokeWidth={2.5} fill="var(--chart-1)" fillOpacity={0.08} activeDot={{ r: 4, strokeWidth: 0 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <figcaption className="sr-only">Hourly temperature and rain probability for the next 24 hours.</figcaption>
      </figure>
    </section>
  );
}
