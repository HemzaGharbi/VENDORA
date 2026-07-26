import { ShoppingBag, Store, Truck, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "How it Works | Vendora",
  description:
    "Learn how Vendora connects buyers and vendors in one seamless marketplace.",
};

export default function HowItWorksPage() {
  const steps = [
    {
      icon: Store,
      title: "Vendors list their products",
      description:
        "Any registered vendor can open a storefront on Vendora, add products with images, sizes, colors, and stock, and start selling within minutes.",
    },
    {
      icon: ShoppingBag,
      title: "Buyers discover & shop",
      description:
        "Customers browse thousands of products across categories, filter by type, price, or vendor, and add items straight to their cart.",
    },
    {
      icon: Truck,
      title: "Orders are placed & shipped",
      description:
        "Once checkout is complete, the vendor is notified instantly, prepares the order, and updates its status until it reaches the buyer's door.",
    },
    {
      icon: ShieldCheck,
      title: "Protected every step of the way",
      description:
        "Stock levels are locked at checkout, orders can be tracked in real time, and our Buyer Protection policy covers every purchase made on Vendora.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-4">
          How Vendora Works
        </h1>
        <p className="text-gray-600 text-lg mb-12 max-w-2xl">
          Vendora is the effortless marketplace connecting brands, marketing
          tools, and independent stores with buyers across Algeria. Here is how
          a purchase flows from start to finish.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="border border-gray-200 rounded-2xl p-6 hover:border-amber-300 transition"
            >
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-4">
                <step.icon size={24} className="text-amber-500" />
              </div>
              <p className="text-xs font-semibold text-amber-500 mb-1">
                STEP {index + 1}
              </p>
              <h2 className="text-xl font-bold mb-2">{step.title}</h2>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-black text-white rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-amber-400 mb-3">
            Want to sell on Vendora?
          </h2>
          <p className="text-zinc-300 leading-relaxed">
            Create a vendor account, choose a subscription plan that fits your
            catalog size, and start listing products the same day. No technical
            setup required.
          </p>
        </div>
      </div>
    </div>
  );
}
