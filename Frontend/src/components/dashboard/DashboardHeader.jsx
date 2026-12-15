import { useState } from "react";
import useSWR from "swr";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../Logo.jsx";

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Location search is unavailable.");
  return response.json();
};

function buildGeocodingUrl(query) {
  const params = new URLSearchParams({ name: query, count: "5", language: "en", format: "json" });
  return `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`;
}

export default function DashboardHeader({ location, onLocationChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const searchUrl = submittedQuery.length >= 2 ? buildGeocodingUrl(submittedQuery) : null;
  const { data, error, isLoading } = useSWR(searchUrl, fetchJson, { revalidateOnFocus: false });
  const results = data?.results ?? [];
  const locationLabel = [location.name, location.admin1].filter(Boolean).join(", ");

  const submitSearch = (event) => {
    event.preventDefault();
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    setSubmittedQuery(query.trim());
  };

  const selectLocation = (result) => {
    onLocationChange({
      name: result.name,
      admin1: result.admin1 ?? "",
      country: result.country ?? "",
      latitude: result.latitude,
      longitude: result.longitude,
    });
    setPickerOpen(false);
    setQuery("");
    setSubmittedQuery("");
  };

  return (
    <header className="mx-auto w-full max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8">
      <nav aria-label="Dashboard navigation" className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-cream shadow-[0_18px_45px_-30px_rgba(7,17,14,0.75)] sm:px-5">
        <Logo subtitle={false} />

        <div className="hidden items-center gap-1 md:flex">
          <a href="#overview" className="rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-ink">Dashboard</a>
          <a href="#forecast" className="rounded-xl px-4 py-2.5 text-sm font-medium text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream">Forecast</a>
          <a href="#advisories" className="rounded-xl px-4 py-2.5 text-sm font-medium text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream">Farm advisory</a>
          <Link to="/company" className="rounded-xl px-4 py-2.5 text-sm font-medium text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream">Company</Link>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setPickerOpen((open) => !open)}
            aria-expanded={pickerOpen}
            aria-controls="location-picker"
            className="inline-flex max-w-[46vw] items-center gap-2 rounded-xl border border-cream/15 px-3 py-2.5 text-sm transition-colors hover:border-cream/50 sm:max-w-none sm:px-4"
          >
            <MapPin className="size-4 shrink-0 text-cream/80" aria-hidden="true" />
            <span className="truncate">{locationLabel}</span>
            <ChevronDown className={`size-4 shrink-0 transition-transform ${pickerOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>

          {pickerOpen && (
            <div id="location-picker" role="dialog" aria-label="Choose forecast location" className="pop-in absolute right-0 top-full z-30 mt-3 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-ink/10 bg-paper p-4 text-ink shadow-[0_24px_70px_-25px_rgba(7,17,14,0.35)]">
              <p className="text-sm font-semibold">Choose a farm region</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/55">Search for a city or district to view its regional forecast.</p>
              <form onSubmit={submitSearch} className="mt-3 flex gap-2">
                <label className="sr-only" htmlFor="location-search">Search city or district</label>
                <input
                  id="location-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
                  }}
                  placeholder="e.g. Kolkata"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-xl border border-ink/15 bg-cream px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-emerald"
                />
                <button type="submit" aria-label="Search locations" className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald text-cream transition-colors hover:bg-ink">
                  <Search className="size-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-3 max-h-60 overflow-y-auto" aria-live="polite">
                {isLoading && <p className="px-2 py-3 text-sm text-ink/55">Searching locations…</p>}
                {error && <p role="alert" className="px-2 py-3 text-sm text-amber">Location search is unavailable. Try again.</p>}
                {!isLoading && submittedQuery.length >= 2 && results.length === 0 && !error && (
                  <p className="px-2 py-3 text-sm text-ink/55">No matching locations found.</p>
                )}
                {results.map((result) => (
                  <button
                    key={`${result.id}-${result.latitude}-${result.longitude}`}
                    type="button"
                    onClick={() => selectLocation(result)}
                    className="flex w-full items-start gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-emerald/10 focus-visible:bg-emerald/10"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold">{result.name}</span>
                      <span className="mt-0.5 block text-xs text-ink/55">{[result.admin1, result.country].filter(Boolean).join(", ")}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
