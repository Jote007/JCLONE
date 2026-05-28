"use client";

import { useState } from "react";
import {
  calcLandedCost,
  DEFAULT_INPUTS,
  type CalcInputs,
} from "@/lib/calculator";
import { formatKes } from "@/lib/format";

interface Props {
  fobUsd?: number;
  vehicleName?: string;
  onClose: () => void;
}

export default function LandedCostCalculator({
  fobUsd,
  vehicleName,
  onClose,
}: Props) {
  const [inputs, setInputs] = useState<CalcInputs>({
    ...DEFAULT_INPUTS,
    fobUsd: fobUsd ?? 0,
  });

  const result = inputs.fobUsd > 0 ? calcLandedCost(inputs) : null;

  const set = (field: keyof CalcInputs, raw: string) => {
    const value = parseFloat(raw) || 0;
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gray-900 text-white px-6 py-5 rounded-t-2xl flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">Landed Cost Calculator</h2>
              {vehicleName && (
                <p className="text-gray-300 text-sm mt-0.5">{vehicleName}</p>
              )}
              <p className="text-xs text-amber-400 mt-1">
                Kenya import estimates — verify with KRA & a licensed clearing agent
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors ml-4 mt-0.5"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Vehicle & Shipping inputs */}
          <section>
            <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">
              Vehicle &amp; Shipping
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide block mb-1.5">
                  FOB Price (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">
                    $
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={inputs.fobUsd || ""}
                    onChange={(e) => set("fobUsd", e.target.value)}
                    placeholder="e.g. 35000"
                    className="w-full pl-7 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide block mb-1.5">
                  Freight &amp; Insurance
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={inputs.freightPct}
                    onChange={(e) => set("freightPct", e.target.value)}
                    className="w-full pr-8 pl-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
                    %
                  </span>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide block mb-1.5">
                  Exchange Rate (KES/USD)
                </label>
                <input
                  type="number"
                  min={1}
                  value={inputs.exchangeRate}
                  onChange={(e) => set("exchangeRate", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </section>

          {/* Misc fees */}
          <section>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm uppercase tracking-wide">
              Miscellaneous Fees
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Editable estimates in KES — confirm actual amounts with your clearing agent
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  { field: "portHandlingKes", label: "Port Handling" },
                  { field: "transportKes", label: "Transport (to dest.)" },
                  { field: "clearingAgentKes", label: "Clearing Agent" },
                ] as { field: keyof CalcInputs; label: string }[]
              ).map(({ field, label }) => (
                <div key={field}>
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wide block mb-1.5">
                    {label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={inputs[field] as number}
                    onChange={(e) => set(field, e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Results */}
          {result ? (
            <section>
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">
                Cost Breakdown
              </h3>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Item
                      </th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Amount (KES)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.lines.map((line, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-100 last:border-0"
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-800">
                            {line.label}
                          </div>
                          {(line.rate || line.note) && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              {[line.rate, line.note]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-semibold">
                          {line.amountKes === 0 ? (
                            <span className="text-green-600 font-medium text-xs bg-green-50 px-2 py-0.5 rounded-full">
                              Zero-rated
                            </span>
                          ) : (
                            <span className="text-gray-900">
                              {formatKes(line.amountKes)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-900 text-white">
                      <td className="px-4 py-4 font-bold text-base">
                        Total Landed Cost
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="font-bold text-xl tabular-nums">
                          {formatKes(result.totalKes)}
                        </div>
                        <div className="text-gray-300 text-xs mt-0.5 tabular-nums">
                          ≈ $
                          {result.totalUsd.toLocaleString("en-US", {
                            maximumFractionDigits: 0,
                          })}{" "}
                          USD
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          ) : (
            <div className="text-center py-10 text-gray-400">
              <div className="text-5xl mb-3">🧮</div>
              <p className="text-sm">Enter a FOB price above to see the full breakdown</p>
            </div>
          )}

          {/* KRA Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex gap-3">
              <span className="text-amber-500 text-lg flex-shrink-0 mt-0.5">⚠️</span>
              <div className="text-sm text-amber-900">
                <p className="font-semibold mb-1">Important — Estimates Only</p>
                <p className="leading-relaxed">
                  All figures are indicative and based on current KRA guidelines
                  for electric vehicles. Rates may change.{" "}
                  <strong>
                    Buyers must confirm all charges with the Kenya Revenue
                    Authority (KRA) at kra.go.ke and a licensed clearing agent
                    before committing to any transaction.
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
