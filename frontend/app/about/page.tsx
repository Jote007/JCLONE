import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-14">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
          About EV Kenya
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          We are on a mission to accelerate Kenya&apos;s transition to clean,
          electric mobility — making premium EVs accessible to every Kenyan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
        <div className="bg-green-50 border border-green-100 rounded-2xl p-8">
          <div className="text-3xl mb-4">🌱</div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            To make electric vehicle ownership in Kenya simple, affordable, and
            transparent — with secure payment options tailored to Kenyan
            customers.
          </p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-8">
          <div className="text-3xl mb-4">🇰🇪</div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Kenya First</h2>
          <p className="text-gray-600 leading-relaxed">
            Built from Nairobi, for Kenya. All prices in KES, payments via
            Pesapal (M-Pesa, Visa, Bank), and Kenya-wide delivery coordination.
          </p>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/vehicles"
          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors"
        >
          Browse Our Vehicles
        </Link>
      </div>
    </div>
  );
}
