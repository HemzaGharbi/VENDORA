import { ShieldCheck, PackageX, RotateCcw, Lock } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Buyer Protection | Vendora",
  description:
    "Shop with confidence on Vendora. Learn about our Buyer Protection policy.",
};

export default function BuyerProtectionPage() {
  const guarantees = [
    {
      icon: Lock,
      title: "Secure checkout",
      description:
        "Stock is verified and reserved the moment you place an order, so you never pay for an item that isn't actually available.",
    },
    {
      icon: PackageX,
      title: "Order not received",
      description:
        "If your order never arrives or arrives significantly different from its description, contact our support team and we will investigate with the vendor on your behalf.",
    },
    {
      icon: RotateCcw,
      title: "Easy cancellations",
      description:
        "Orders still in PENDING status can be cancelled directly from your Orders page, with stock automatically returned to the vendor.",
    },
    {
      icon: ShieldCheck,
      title: "Vendor accountability",
      description:
        "Every vendor on Vendora manages their own storefront, but order status, stock, and pricing are tracked transparently on our platform at every step.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-4">
          Buyer Protection
        </h1>
        <p className="text-gray-600 text-lg mb-12 max-w-2xl">
          We want every purchase on Vendora to feel safe. Here is what is
          covered when you shop with us.
        </p>

        <div className="space-y-6">
          {guarantees.map((item) => (
            <div
              key={item.title}
              className="flex gap-4 border border-gray-200 rounded-2xl p-6"
            >
              <div className="w-12 h-12 shrink-0 bg-amber-50 rounded-xl flex items-center justify-center">
                <item.icon size={22} className="text-amber-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold mb-1">{item.title}</h2>
                <p className="text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-gray-50 border border-gray-200 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-2">Need help with an order?</h2>
          <p className="text-gray-600 leading-relaxed">
            Visit your{" "}
            <Link href="/en/orders" className="text-amber-600 hover:underline">
              Orders page
            </Link>{" "}
            to track status, or reach out through our{" "}
            <Link href="/en/contact" className="text-amber-600 hover:underline">
              Contact page
            </Link>{" "}
            and our support team will assist you.
          </p>
        </div>
      </div>
    </div>
  );
}
