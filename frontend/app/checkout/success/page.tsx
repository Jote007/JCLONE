"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fetchOrderStatus, type Order } from "@/lib/api";
import { formatKes } from "@/lib/format";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [polling, setPolling] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setError("No order ID provided.");
      setLoading(false);
      return;
    }
    try {
      const data = await fetchOrderStatus(orderId);
      setOrder(data);
    } catch {
      setError("Failed to load order details.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Poll for status if PENDING
  useEffect(() => {
    if (!order || order.status !== "PENDING" || polling) return;
    setPolling(true);
    const interval = setInterval(async () => {
      try {
        if (!orderId) return;
        const data = await fetchOrderStatus(orderId);
        setOrder(data);
        if (data.status !== "PENDING") {
          clearInterval(interval);
          setPolling(false);
        }
      } catch {
        // ignore polling errors
      }
    }, 5000);
    return () => {
      clearInterval(interval);
      setPolling(false);
    };
  }, [order, orderId, polling]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full mx-auto mb-4" />
        <p className="text-gray-500">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Order Not Found
        </h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <Link
          href="/vehicles"
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
        >
          Browse Vehicles
        </Link>
      </div>
    );
  }

  const statusConfig: Record<
    Order["status"],
    {
      label: string;
      color: string;
      bg: string;
      border: string;
      icon: string;
      message: string;
    }
  > = {
    PAID: {
      label: "Payment Successful",
      color: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-200",
      icon: "✅",
      message:
        "Your down payment has been received! Our team will contact you within 24 hours to arrange delivery of your new electric vehicle.",
    },
    PENDING: {
      label: "Payment Pending",
      color: "text-yellow-700",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      icon: "⏳",
      message:
        "Your payment is being processed. This page will automatically update once confirmed. This may take a few minutes.",
    },
    FAILED: {
      label: "Payment Failed",
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "❌",
      message:
        "Unfortunately, your payment could not be processed. Please try again or contact our support team.",
    },
    CANCELLED: {
      label: "Payment Cancelled",
      color: "text-gray-700",
      bg: "bg-gray-50",
      border: "border-gray-200",
      icon: "🚫",
      message:
        "Your payment was cancelled. If this was a mistake, you can try again from the vehicle page.",
    },
  };

  const config = statusConfig[order.status];

  const nextSteps: Record<Order["status"], string[]> = {
    PAID: [
      "You will receive a confirmation email shortly",
      "Our sales team will call you within 24 hours",
      "Vehicle delivery will be arranged based on your location",
      "Remaining balance to be paid upon delivery",
    ],
    PENDING: [
      "Your payment is being verified by Pesapal",
      "Do not close this page — it will refresh automatically",
      "Check your M-Pesa or bank for a deduction confirmation",
      "Contact us if the status does not update within 30 minutes",
    ],
    FAILED: [
      "No charges have been made to your account",
      "You can retry the payment from the vehicle detail page",
      "Ensure your payment method has sufficient funds",
      "Contact support if the issue persists",
    ],
    CANCELLED: [
      "No charges have been made to your account",
      "Browse more vehicles and try again anytime",
      "Our team is available if you need assistance",
    ],
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      {/* Status Banner */}
      <div
        className={`${config.bg} ${config.border} border rounded-2xl p-6 mb-6 text-center`}
      >
        <div className="text-5xl mb-3">{config.icon}</div>
        <h1 className={`text-2xl font-extrabold ${config.color} mb-2`}>
          {config.label}
        </h1>
        <p className="text-gray-600 leading-relaxed">{config.message}</p>
        {order.status === "PENDING" && (
          <div className="mt-3 flex items-center justify-center gap-2 text-yellow-600 text-sm">
            <div className="animate-spin w-4 h-4 border-2 border-yellow-300 border-t-yellow-600 rounded-full" />
            Checking payment status...
          </div>
        )}
      </div>

      {/* Order Details Card */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6 shadow-sm">
        <div className="bg-gray-900 text-white px-6 py-4">
          <h2 className="font-bold text-lg">Order Details</h2>
          <p className="text-gray-400 text-sm font-mono mt-0.5">
            #{order.id.split("-")[0].toUpperCase()}
          </p>
        </div>
        <div className="p-6 space-y-4">
          {/* Vehicle Info */}
          <div className="flex items-start justify-between pb-4 border-b border-gray-100">
            <div>
              <p className="text-xs text-green-700 font-semibold uppercase tracking-wide mb-1">
                {order.vehicle.brand.name}
              </p>
              <p className="font-bold text-gray-900 text-lg">
                {order.vehicle.model}
              </p>
              <p className="text-gray-500 text-sm">{order.vehicle.year}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 mb-1">Down Payment Paid</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {formatKes(order.amountKes)}
              </p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Customer Name</p>
              <p className="font-medium text-gray-800">{order.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="font-medium text-gray-800">{order.customerEmail}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Phone</p>
              <p className="font-medium text-gray-800">
                {order.customerPhone}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Status</p>
              <span
                className={`inline-flex items-center gap-1 text-sm font-semibold ${config.color}`}
              >
                {config.icon} {order.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
        <h2 className="font-bold text-gray-900 text-lg mb-4">Next Steps</h2>
        <ul className="space-y-3">
          {nextSteps[order.status].map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
              <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/vehicles"
          className="flex-1 text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          Browse More Vehicles
        </Link>
        {(order.status === "FAILED" || order.status === "CANCELLED") && (
          <Link
            href={`/vehicles/${order.vehicleId}`}
            className="flex-1 text-center border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
          >
            Try Again
          </Link>
        )}
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
