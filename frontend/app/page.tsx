import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gray-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/40 via-gray-900 to-gray-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-green-600/20 border border-green-500/30 rounded-full px-4 py-2 mb-6">
              <span className="text-green-400 text-sm font-medium">
                Kenya&apos;s #1 EV Marketplace
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Drive Electric.
              <br />
              <span className="text-green-400">Drive Kenya.</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-2xl leading-relaxed">
              Discover premium electric vehicles tailored for Kenya&apos;s
              roads. From Nairobi&apos;s urban streets to intercity highways —
              clean, efficient, and powerful. Reserve with a secure escrow down
              payment via Pesapal.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/vehicles"
                className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors shadow-lg shadow-green-900/30"
              >
                Browse Vehicles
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
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 border border-gray-600 hover:border-gray-400 text-gray-300 hover:text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative element */}
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-10 pointer-events-none">
          <div className="absolute right-20 top-20 w-96 h-96 bg-green-500 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Stats */}
      <section className="bg-green-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: "6+", label: "EV Models" },
              { value: "5", label: "Top Brands" },
              { value: "KES", label: "Priced in" },
              { value: "Nairobi", label: "Based in" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl sm:text-3xl font-bold">
                  {stat.value}
                </div>
                <div className="text-green-100 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose EV Kenya?
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              We make buying an electric vehicle in Kenya simple, transparent,
              and secure.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🔍",
                title: "Filter by Brand, Range & Year",
                description:
                  "Narrow down your perfect EV using powerful filters — search by brand, driving range, model year, and more. Find exactly what fits your lifestyle.",
              },
              {
                icon: "🔒",
                title: "Secure Escrow via Pesapal",
                description:
                  "Your down payment is held in escrow via Pesapal — Kenya's trusted payment aggregator. Pay securely via M-Pesa, Visa, or bank transfer.",
              },
              {
                icon: "🚚",
                title: "Kenya-wide Delivery",
                description:
                  "We coordinate delivery across Kenya — whether you&apos;re in Nairobi, Mombasa, Kisumu or beyond. Your EV comes to you.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-8 hover:shadow-lg hover:border-green-200 transition-all group"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-green-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular EV Brands */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Top EV Brands Available
            </h2>
            <p className="text-gray-500">
              Curated selection from the world&apos;s leading electric vehicle
              manufacturers
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {["BYD", "Tesla", "Nissan", "Volkswagen", "Hyundai"].map(
              (brand) => (
                <Link
                  key={brand}
                  href={`/vehicles?brand=${brand}`}
                  className="bg-white border border-gray-200 hover:border-green-500 rounded-xl px-6 py-3 font-semibold text-gray-700 hover:text-green-700 transition-all shadow-sm hover:shadow-md"
                >
                  {brand}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Go Electric?
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Browse our full catalogue of electric vehicles and reserve yours
            today with a secure down payment.
          </p>
          <Link
            href="/vehicles"
            className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-10 py-4 rounded-xl text-lg transition-colors"
          >
            Browse All Vehicles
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
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
