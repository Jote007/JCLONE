"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchVehicles, type Vehicle } from "@/lib/api";
import {
  calcLandedCost,
  DEFAULT_INPUTS,
  type CalcInputs,
} from "@/lib/calculator";
import { formatKes } from "@/lib/format";

export default function CalculatorPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [inputs, setInputs] = useState<CalcInputs>({ ...DEFAULT_INPUTS });

  useEffect(() => {
    fetchVehicles().then(setVehicles).catch(() => {});
  }, []);

  const handleVehicleSelect = (id: string) => {
    setSelectedId(id);
    const v = vehicles.find((v) => v.id === id);
    if (v?.fobPriceUsd) {
      setInputs((prev) => ({ ...prev, fobUsd: v.fobPriceUsd! }));
    }
  };

  const set = (field: keyof CalcInputs, raw: string) => {
    const value = parseFloat(raw) || 0;
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  const selectedVehicle = vehicles.find((v) => v.id === selectedId);
  const result = inputs.fobUsd > 0 ? calcLandedCost(inputs) : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/" className="hover:text-green-600 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Landed Cost Calculator</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Kenya EV Landed Cost Calculator
        </h1>
        <p className="text-gray-500 max-w-2xl">
          Estimate the full import cost of an electric vehicle to Kenya — including
          duties, levies, VAT, and logistics. All figures are estimates; always
          confirm with KRA and a licensed clearing agent.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vehicle picker */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Select a Vehicle</h2>
            <select
              value={selectedId}
              onChange={(e) => handleVehicleSelect(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            >
              <option value="">— Enter FOB manually —</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand.name} {v.model} ({v.year})
                </option>
              ))}
            </select>

            {selectedVehicle && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">FOB Price</span>
                  <span className="font-semibold text-gray-900">
                    ${selectedVehicle.fobPriceUsd?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Range</span>
                  <span className="font-medium text-gray-800">{selectedVehicle.rangeKm} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Battery</span>
                  <span className="font-medium text-gray-800">{selectedVehicle.batteryKwh} kWh</span>
                </div>
                <div className="pt-2 border-t border-green-200">
                  <Link
                    href={`/vehicles/${selectedVehicle.id}`}
                    className="text-green-700 hover:text-green-800 font-medium text-xs"
                  >
                    View full listing →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Vehicle & Shipping */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-gray-900">Vehicle &amp; Shipping</h2>

            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-1.5">
                FOB Price (USD)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">$</span>
                <input
                  type="number"
                  min={0}
                  value={inputs.fobUsd || ""}
                  onChange={(e) => set("fobUsd", e.target.value)}
                  placeholder="e.g. 35000"
                  className="w-full pl-7 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-1.5">
                Freight &amp; Insurance (% of FOB)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={inputs.freightPct}
                  onChange={(e) => set("freightPct", e.target.value)}
                  className="w-full pr-8 pl-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">%</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-1.5">
                Exchange Rate (KES per USD)
              </label>
              <input
                type="number"
                min={1}
                value={inputs.exchangeRate}
                onChange={(e) => set("exchangeRate", e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Misc fees */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-bold text-gray-900">Miscellaneous Fees</h2>
              <p className="text-xs text-gray-500 mt-0.5">Editable estimates in KES</p>
            </div>

            {(
              [
                { field: "portHandlingKes", label: "Port Handling & Clearance" },
                { field: "transportKes", label: "Transport to Destination" },
                { field: "clearingAgentKes", label: "Clearing Agent Fee" },
              ] as { field: keyof CalcInputs; label: string }[]
            ).map(({ field, label }) => (
              <div key={field}>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-1.5">
                  {label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={inputs[field] as number}
                  onChange={(e) => set(field, e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Breakdown */}
        <div className="lg:col-span-3 space-y-6">
          {result ? (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">FOB Price</p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    ${inputs.fobUsd.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">{formatKes(result.fobKes)}</p>
                </div>
                <div className="bg-green-600 rounded-2xl p-5 shadow-sm text-white">
                  <p className="text-xs text-green-200 uppercase tracking-wide mb-1">Total Landed Cost</p>
                  <p className="text-2xl font-extrabold">{formatKes(result.totalKes)}</p>
                  <p className="text-sm text-green-200 mt-0.5">
                    ≈ ${result.totalUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })} USD
                  </p>
                </div>
              </div>

              {/* Breakdown table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Full Cost Breakdown</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    KRA duty rates for electric vehicles (Finance Act 2023)
                  </p>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">Item</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">Amount (KES)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lines.map((line, i) => (
                      <tr key={i} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="font-medium text-gray-800">{line.label}</div>
                          {(line.rate || line.note) && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              {[line.rate, line.note].filter(Boolean).join(" · ")}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right tabular-nums font-semibold">
                          {line.amountKes === 0 ? (
                            <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-0.5 rounded-full">
                              Zero-rated
                            </span>
                          ) : (
                            <span className="text-gray-900">{formatKes(line.amountKes)}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-900 text-white">
                      <td className="px-6 py-4 font-bold text-base">Total Landed Cost</td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-xl tabular-nums">{formatKes(result.totalKes)}</div>
                        <div className="text-gray-300 text-xs mt-0.5 tabular-nums">
                          ≈ ${result.totalUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })} USD
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-24 text-center px-8">
              <div className="text-6xl mb-4">🧮</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Enter a FOB price to get started
              </h3>
              <p className="text-gray-500 text-sm max-w-sm">
                Select a vehicle from the list or enter a FOB price manually to
                see the full Kenya landed cost breakdown.
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <div className="flex gap-3">
              <span className="text-amber-500 text-xl flex-shrink-0 mt-0.5">⚠️</span>
              <div className="text-sm text-amber-900">
                <p className="font-bold mb-1">Important Disclaimer</p>
                <p className="leading-relaxed">
                  All figures are indicative estimates based on current KRA guidelines for electric
                  vehicles. Duty rates, exchange rates, and fees are subject to change without
                  notice.{" "}
                  <strong>
                    Buyers must confirm all charges directly with the Kenya Revenue Authority
                    (KRA) at kra.go.ke and a licensed clearing agent before committing to any
                    import transaction.
                  </strong>{" "}
                  EV Kenya accepts no liability for inaccuracies in these estimates.
                </p>
              </div>
            </div>
          </div>

          {/* KRA duty reference */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-3 text-sm">
              Kenya EV Duty Rates Reference
            </h3>
            <div className="space-y-2 text-sm">
              {[
                { label: "Import Duty", rate: "0%", note: "Zero-rated for EVs — Finance Act 2023" },
                { label: "Excise Duty", rate: "25%", note: "Applied on CIF value" },
                { label: "VAT", rate: "16%", note: "On CIF + Import Duty + Excise Duty" },
                { label: "Railway Dev. Levy", rate: "2%", note: "On CIF value" },
                { label: "IDF", rate: "3.5%", note: "On CIF, minimum KES 5,000" },
                { label: "KEBS Standard Levy", rate: "0.2%", note: "On CIF value" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
                  <div>
                    <span className="font-medium text-gray-800">{row.label}</span>
                    <span className="text-gray-500 text-xs ml-2">{row.note}</span>
                  </div>
                  <span className={`font-bold tabular-nums ${row.rate === "0%" ? "text-green-600" : "text-gray-900"}`}>
                    {row.rate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
