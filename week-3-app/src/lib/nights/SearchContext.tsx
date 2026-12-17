"use client";

// Where + when + filters, shared by the nav search bar and the feed.
// A chosen city is remembered in this browser; exact location is kept in memory only.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_FILTERS, type Filters, type Place } from "./types";

const CITY_KEY = "dt-place-city";

interface SearchValue {
  place: Place | null;
  /** false until the saved city has been read (avoids a flash of "All cities"). */
  placeReady: boolean;
  setPlace: (p: Place | null) => void;
  filters: Filters;
  setFilters: (f: Filters | ((prev: Filters) => Filters)) => void;
}

const Ctx = createContext<SearchValue | null>(null);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [place, setPlaceState] = useState<Place | null>(null);
  const [placeReady, setPlaceReady] = useState(false);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  useEffect(() => {
    try {
      const city = localStorage.getItem(CITY_KEY);
      if (city === "edinburgh" || city === "glasgow" || city === "manchester") setPlaceState({ kind: "city", city });
    } catch {
      // Storage can be blocked in private windows and embedded browsers.
    }
    setPlaceReady(true);
  }, []);

  const setPlace = useCallback((p: Place | null) => {
    setPlaceState(p);
    try {
      if (p?.kind === "city") localStorage.setItem(CITY_KEY, p.city);
      else localStorage.removeItem(CITY_KEY);
    } catch {
      // Keep the in-memory choice even when the browser cannot persist it.
    }
  }, []);

  const value = useMemo(() => ({ place, placeReady, setPlace, filters, setFilters }), [place, placeReady, setPlace, filters]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSearch() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSearch needs SearchProvider");
  return v;
}
