"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchVehicle, initiatePayment, type Vehicle } from "@/lib/api";
import { formatKes } from "@/lib/format";
import LandedCostCalculator from "@/components/LandedCostCalculator";

export default function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showCalc, setShowCalc] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchVehicle(id);
        setVehicle(data);
      } catch {
        setError("Vehicle not found.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200 rounded-2xl mb-8" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-5xl mb-4">😔</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Vehicle Not Found
        </h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <Link
          href="/vehicles"
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const imageUrl =
    vehicle.imageUrls?.[0] ||
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800";

  const specs = [
    {
      label: "Battery Capacity",
      value: `${vehicle.batteryKwh} kWh`,
      icon: "🔋",
    },
    { label: "Range", value: `${vehicle.rangeKm} km`, icon: "📍" },
    { label: "Top Speed", value: `${vehicle.topSpeedKmh} km/h`, icon: "⚡" },
    {
      label: "Charging Time",
      value: `${vehicle.chargingTimeH} hours`,
      icon: "⏱",
    },
    { label: "Year", value: String(vehicle.year), icon: "📅" },
    { label: "Color", value: vehicle.color || "N/A", icon: "🎨" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-green-600 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          href="/vehicles"
          className="hover:text-green-600 transition-colors"
        >
          Vehicles
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{vehicle.model}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Image */}
        <div>
          <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-gray-100 shadow-lg">
            <Image
              src={imageUrl}
              alt={`${vehicle.brand.name} ${vehicle.model}`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              unoptimized
            />
            <div className="absolute top-4 left-4">
              <span className="bg-green-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
                {vehicle.year}
              </span>
            </div>
          </div>
          {/* Additional images placeholder */}
          {vehicle.imageUrls.length > 1 && (
            <div className="flex gap-3 mt-4">
              {vehicle.imageUrls.slice(1, 4).map((url, i) => (
                <div
                  key={i}
                  className="relative w-24 h-16 rounded-lg overflow-hidden border-2 border-gray-200 cursor-pointer hover:border-green-500 transition-colors"
                >
                  <Image
                    src={url}
                    alt={`View ${i + 2}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div>
          <div className="mb-4">
            <p className="text-green-700 font-semibold text-sm uppercase tracking-wide mb-1">
              {vehicle.brand.name} &bull; {vehicle.brand.country}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
              {vehicle.model}
            </h1>
            {vehicle.description && (
              <p className="text-gray-600 leading-relaxed">
                {vehicle.description}
              </p>
            )}
          </div>

          {/* Pricing */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 mb-6">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Vehicle Price</p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {formatKes(vehicle.priceKes)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 mb-1">FOB Price</p>
                <p className="text-xl font-bold text-gray-700">
                  ${vehicle.fobPriceUsd.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Down Payment (10%)</p>
                <p className="text-2xl font-bold text-green-700">
                  {formatKes(vehicle.downPaymentKes)}
                </p>
              </div>
              <button
                onClick={() => setShowCalc(true)}
                className="flex items-center gap-2 text-sm font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-4 py-2 rounded-xl transition-colors"
              >
                🧮 Calculate Landed Cost
              </button>
            </div>
            <div className="pt-4 border-t border-green-200">
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className="text-green-600">🔒</span>
                Secure escrow payment via Pesapal — M-Pesa, Visa, or Bank
                Transfer
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-4 rounded-xl text-lg transition-colors shadow-lg shadow-green-600/20 mb-4"
          >
            Reserve with Down Payment
          </button>

          <p className="text-center text-sm text-gray-500 mb-6">
            No commitment beyond the down payment. Full terms explained before
            final purchase.
          </p>

          {/* Specs Grid */}
          <div>
            <h2 className="font-bold text-gray-900 text-lg mb-4">
              Vehicle Specifications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-gray-50 border border-gray-100 rounded-xl p-3"
                >
                  <div className="text-lg mb-1">{spec.icon}</div>
                  <p className="text-xs text-gray-500 mb-0.5">{spec.label}</p>
                  <p className="text-sm font-semibold text-gray-800">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Landed Cost Calculator Modal */}
      {showCalc && (
        <LandedCostCalculator
          fobUsd={vehicle.fobPriceUsd}
          vehicleName={`${vehicle.brand.name} ${vehicle.model} (${vehicle.year})`}
          onClose={() => setShowCalc(false)}
        />
      )}

      {/* Reservation Modal */}
      {showModal && (
        <ReservationModal
          vehicle={vehicle}
          onClose={() => setShowModal(false)}
          onSuccess={(redirectUrl) => {
            router.push(redirectUrl);
          }}
        />
      )}
    </div>
  );
}

interface ReservationModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onSuccess: (redirectUrl: string) => void;
}

function ReservationModal({
  vehicle,
  onClose,
  onSuccess,
}: ReservationModalProps) {
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.customerName.trim()) errs.customerName = "Full name is required";
    if (!form.customerEmail.trim()) {
      errs.customerEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
      errs.customerEmail = "Enter a valid email address";
    }
    if (!form.customerPhone.trim()) {
      errs.customerPhone = "Phone number is required";
    } else if (
      !/^(\+254|07|01)\d{8,10}$/.test(form.customerPhone.replace(/\s/g, ""))
    ) {
      errs.customerPhone =
        "Enter a valid Kenyan phone number (e.g. 07XX XXX XXX or +254XXXXXXXXX)";
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await initiatePayment({
        vehicleId: vehicle.id,
        ...form,
      });
      onSuccess(result.redirectUrl);
    } catch {
      setSubmitError(
        "Payment initiation failed. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gray-900 text-white px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">Reserve Your Vehicle</h2>
              <p className="text-gray-300 text-sm mt-1">{vehicle.model}</p>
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
          <div className="mt-4 bg-green-600/20 border border-green-500/30 rounded-xl px-4 py-3">
            <p className="text-sm text-gray-300">
              Down Payment Required:{" "}
              <span className="text-green-400 font-bold text-base">
                {formatKes(vehicle.downPaymentKes)}
              </span>
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
              {submitError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              placeholder="e.g. John Kamau"
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.customerName
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300"
              }`}
            />
            {errors.customerName && (
              <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="customerEmail"
              value={form.customerEmail}
              onChange={handleChange}
              placeholder="e.g. john@example.com"
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.customerEmail
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300"
              }`}
            />
            {errors.customerEmail && (
              <p className="mt-1 text-xs text-red-600">
                {errors.customerEmail}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="customerPhone"
              value={form.customerPhone}
              onChange={handleChange}
              placeholder="e.g. 07XX XXX XXX or +254XXXXXXXXX"
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.customerPhone
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300"
              }`}
            />
            {errors.customerPhone && (
              <p className="mt-1 text-xs text-red-600">
                {errors.customerPhone}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-400">
              Kenyan format: 07XX XXX XXX or +254 7XX XXX XXX
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Processing...
                </>
              ) : (
                <>Proceed to Payment &rarr;</>
              )}
            </button>
          </div>

          <p className="text-center text-xs text-gray-400">
            You will be redirected to Pesapal to complete your payment securely
            via M-Pesa, Visa, or Bank Transfer.
          </p>
        </form>
      </div>
    </div>
  );
}
