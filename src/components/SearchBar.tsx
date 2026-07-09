import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { CityResult } from '../types';

interface SearchBarProps {
  onSelectCity: (city: CityResult) => void;
  selectedCity: CityResult | null;
}

const QUICK_CITIES: CityResult[] = [
  { id: 5128581, name: 'New York', latitude: 40.71427, longitude: -74.00597, country: 'United States', country_code: 'US', admin1: 'New York' },
  { id: 2643743, name: 'London', latitude: 51.50853, longitude: -0.12574, country: 'United Kingdom', country_code: 'GB', admin1: 'England' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.69171, country: 'Japan', country_code: 'JP', admin1: 'Tokyo' },
  { id: 2147714, name: 'Sydney', latitude: -33.86785, longitude: 151.20732, country: 'Australia', country_code: 'AU', admin1: 'New South Wales' },
  { id: 3128760, name: 'Barcelona', latitude: 41.38879, longitude: 2.15899, country: 'Spain', country_code: 'ES', admin1: 'Catalonia' }
];

export default function SearchBar({ onSelectCity, selectedCity }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close search results dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch results from Open-Meteo Geocoding API
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setError(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`
        );
        if (!response.ok) {
          throw new Error('Failed to retrieve search results');
        }
        const data = await response.json();
        if (data.results && Array.isArray(data.results)) {
          setResults(data.results);
          setIsOpen(true);
        } else {
          setResults([]);
          if (query.trim().length >= 2) {
            setError('No cities found for your query.');
          }
        }
      } catch (err: any) {
        console.error('Error fetching city data:', err);
        setError('Connection issues. Please check your internet.');
      } finally {
        setLoading(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (city: CityResult) => {
    onSelectCity(city);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div id="search-section" className="w-full max-w-2xl mx-auto space-y-4">
      <div ref={dropdownRef} className="relative">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-slate-400">
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </span>
          <input
            id="city-search-input"
            type="text"
            className="w-full pl-12 pr-10 py-3 bg-white hover:bg-slate-50/40 focus:bg-white text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200/70 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/10 focus:outline-none transition-all duration-200 text-sm font-sans shadow-xs"
            placeholder="Search for cities worldwide (e.g., Paris, Singapore, Vancouver)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
          />
          {query && (
            <button
              id="clear-search-button"
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                setIsOpen(false);
              }}
              className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Dropdown search results */}
        {isOpen && (query.trim().length >= 2 || results.length > 0 || error) && (
          <div
            id="search-results-dropdown"
            className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto animate-in fade-in duration-150"
          >
            {loading && results.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-400 font-sans flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                Searching geographical indexes...
              </div>
            )}
            {error && !loading && (
              <div className="p-4 text-center text-xs text-slate-500 font-sans">
                {error}
              </div>
            )}
            {!loading && results.length === 0 && query.trim().length >= 2 && !error && (
              <div className="p-4 text-center text-xs text-slate-500 font-sans">
                No cities found. Try checking the spelling.
              </div>
            )}
            {results.map((city) => (
              <button
                key={city.id}
                id={`city-result-${city.id}`}
                onClick={() => handleSelect(city)}
                className="w-full text-left px-5 py-3 hover:bg-blue-50/50 flex items-center justify-between border-b border-slate-100 last:border-0 transition-colors duration-150 group"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                  <div>
                    <span className="text-sm font-medium text-slate-700 group-hover:text-blue-600 transition-colors">
                      {city.name}
                    </span>
                    <span className="text-xs text-slate-400 ml-2">
                      {city.admin1 ? `${city.admin1}, ` : ''}{city.country || ''}
                    </span>
                  </div>
                </div>
                {city.country_code && (
                  <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-500 px-2 py-0.5 rounded tracking-wider">
                    {city.country_code}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Select Cities */}
      <div id="quick-cities-container" className="flex flex-wrap items-center justify-center gap-2 pt-1 font-mono text-[10px]">
        <span className="font-bold text-slate-400 uppercase tracking-widest mr-2">Popular:</span>
        {QUICK_CITIES.map((city) => {
          const isSelected = selectedCity?.id === city.id;
          return (
            <button
              key={city.id}
              id={`quick-city-${city.id}`}
              onClick={() => onSelectCity(city)}
              className={`px-3 py-1 border rounded-full font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100/60 hover:text-slate-800'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
