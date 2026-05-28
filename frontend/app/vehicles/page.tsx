"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  fetchVehicles,
  fetchBrands,
  fetchFilterMeta,
  type Vehicle,
  type Brand,
} from "@/lib/api";
import { formatKes } from "@/lib/format";
import LandedCostCalculator from "@/components/LandedCostCalculator";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [filterMeta, setFilterMeta] = useState<{
    years: number[];
    rangeMin: number;
    rangeMax: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [minRange, setMinRange] = useState<string>("");
  const [maxRange, setMaxRange] = useState<string>("");

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [brandsData, meta] = await Promise.all([
          fetchBrands(),
          fetchFilterMeta(),
        ]);
        setBrands(brandsData);
        setFilterMeta(meta);
      } catch {
        // silently fail for meta - vehicles will still load
      }
    };
    loadMeta();
  }, []);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (selectedBrands.length === 1) params.brand = selectedBrands[0];
      if (minRange) params.minRange = minRange;
      if (maxRange) params.maxRange = maxRange;
      if (selectedYears.length === 1) params.year = String(selectedYears[0]);
      const data = await fetchVehicles(params);
      // Client-side filter for multiple brands/years
      const filtered = data.filter((v) => {
        const brandMatch =
          selectedBrands.length === 0 ||
          selectedBrands.some((b) =>
            v.brand.name.toLowerCase().includes(b.toLowerCase())
          );
        const yearMatch =
          selectedYears.length === 0 || selectedYears.includes(v.year);
        return brandMatch && yearMatch;
      });
      setVehicles(filtered);
    } catch {
      setError("Failed to load vehicles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedBrands, selectedYears, minRange, maxRange]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
  };

  const toggleYear = (year: number) => {
    setSelectedYears((prev) =>
      prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year]
    );
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedYears([]);
    setMinRange("");
    setMaxRange("");
  };

  const hasFilters =
    selectedBrands.length > 0 ||
    selectedYears.length > 0 ||
    minRange ||
    maxRange;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Electric Vehicles</h1>
        <p className="text-gray-500 mt-2">
          Explore our curated selection of premium EVs for Kenyan roads
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-24">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-900 text-lg">Filters</h2>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-green-600 hover:text-green-800 font-medium"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">
                Brand
              </h3>
              <div className="space-y-2">
                {brands.map((brand) => (
                  <label
                    key={brand.id}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand.name)}
                      onChange={() => toggleBrand(brand.name)}
                      className="w-4 h-4 accent-green-600 rounded"
                    />
                    <span className="text-gray-700 text-sm group-hover:text-green-700 transition-colors">
                      {brand.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Year Filter */}
            {filterMeta && filterMeta.years.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">
                  Year
                </h3>
                <div className="space-y-2">
                  {filterMeta.years.map((year) => (
                    <label
                      key={year}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedYears.includes(year)}
                        onChange={() => toggleYear(year)}
                        className="w-4 h-4 accent-green-600 rounded"
                      />
                      <span className="text-gray-700 text-sm group-hover:text-green-700 transition-colors">
                        {year}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Range Filter */}
            <div className="mb-2">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">
                Range (km)
              </h3>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">
                    Min
                  </label>
                  <input
                    type="number"
                    placeholder={
                      filterMeta?.rangeMin
                        ? String(filterMeta.rangeMin)
                        : "300"
                    }
                    value={minRange}
                    onChange={(e) => setMinRange(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">
                    Max
                  </label>
                  <input
                    type="number"
                    placeholder={
                      filterMeta?.rangeMax
                        ? String(filterMeta.rangeMax)
                        : "700"
                    }
                    value={maxRange}
                    onChange={(e) => setMaxRange(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Vehicle Grid */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse"
                >
                  <div className="h-48 bg-gray-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                    <div className="h-8 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No vehicles found
              </h3>
              <p className="text-gray-500 mb-6">
                Try adjusting your filters to see more results
              </p>
              <button
                onClick={clearFilters}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm mb-5">
                {vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""}{" "}
                found
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const [showCalc, setShowCalc] = useState(false);
  const imageUrl =
    vehicle.imageUrls?.[0] ||
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800";

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-green-300 transition-all duration-300 group flex flex-col">
        {/* Image */}
        <div className="relative h-48 overflow-hidden bg-gray-100">
          <Image
            src={imageUrl}
            alt={`${vehicle.brand.name} ${vehicle.model}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
          />
          <div className="absolute top-3 left-3">
            <span className="bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
              {vehicle.year}
            </span>
          </div>
          {vehicle.color && (
            <div className="absolute top-3 right-3">
              <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium px-2 py-1 rounded-full">
                {vehicle.color}
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-5 flex flex-col flex-1">
          <div className="mb-3">
            <p className="text-xs text-green-700 font-semibold uppercase tracking-wide mb-1">
              {vehicle.brand.name} &bull; {vehicle.brand.country}
            </p>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">
              {vehicle.model}
            </h3>
          </div>

          {/* Specs Row */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center bg-gray-50 rounded-lg py-2">
              <div className="text-xs text-gray-500 mb-0.5">Range</div>
              <div className="text-sm font-semibold text-gray-800">
                {vehicle.rangeKm}km
              </div>
            </div>
            <div className="text-center bg-gray-50 rounded-lg py-2">
              <div className="text-xs text-gray-500 mb-0.5">Battery</div>
              <div className="text-sm font-semibold text-gray-800">
                {vehicle.batteryKwh}kWh
              </div>
            </div>
            <div className="text-center bg-gray-50 rounded-lg py-2">
              <div className="text-xs text-gray-500 mb-0.5">Top Speed</div>
              <div className="text-sm font-semibold text-gray-800">
                {vehicle.topSpeedKmh}km/h
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="mt-auto">
            {/* FOB + KES prices */}
            <div className="flex items-end justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500">Price (KES)</p>
                <p className="text-lg font-bold text-gray-900">
                  {formatKes(vehicle.priceKes)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">FOB Price</p>
                <p className="text-base font-semibold text-gray-700">
                  ${vehicle.fobPriceUsd.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-gray-500">Down Payment</p>
                <p className="text-sm font-semibold text-green-700">
                  {formatKes(vehicle.downPaymentKes)}
                </p>
              </div>
              <button
                onClick={() => setShowCalc(true)}
                className="flex items-center gap-1.5 text-xs font-semibold text-green-700 border border-green-300 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                🧮 Landed Cost
              </button>
            </div>

            <Link
              href={`/vehicles/${vehicle.id}`}
              className="block w-full text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>

      {showCalc && (
        <LandedCostCalculator
          fobUsd={vehicle.fobPriceUsd}
          vehicleName={`${vehicle.brand.name} ${vehicle.model} (${vehicle.year})`}
          onClose={() => setShowCalc(false)}
        />
      )}
    </>
  );
}
