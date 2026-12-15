import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Moon, Sun } from "lucide-react";

export function weatherDescription(code) {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Variable conditions";
}

export function WeatherIcon({ code, className = "size-6", isDay = true }) {
  let Icon = Cloud;
  if (code === 0) Icon = isDay ? Sun : Moon;
  else if (code === 1 || code === 2) Icon = isDay ? CloudSun : Cloud;
  else if ([45, 48].includes(code)) Icon = CloudFog;
  else if ([51, 53, 55, 56, 57].includes(code)) Icon = CloudDrizzle;
  else if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) Icon = CloudRain;
  else if ([71, 73, 75, 77, 85, 86].includes(code)) Icon = CloudSnow;
  else if ([95, 96, 99].includes(code)) Icon = CloudLightning;
  return <Icon className={className} aria-hidden="true" />;
}

export function formatHour(time) {
  if (!time) return "—";
  const [hours, minutes] = time.slice(11, 16).split(":");
  const hour = Number(hours);
  const formatted = hour % 12 || 12;
  return `${formatted}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatDay(date) {
  if (!date) return "—";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(new Date(year, month - 1, day, 12));
}
