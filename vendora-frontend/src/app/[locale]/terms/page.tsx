export const metadata = {
  title: "Terms & Conditions | Vendora",
  description: "Terms and conditions for using the Vendora marketplace.",
};

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By creating an account, browsing, or making a purchase on Vendora, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the platform.",
  },
  {
    title: "2. Marketplace Role",
    content:
      "Vendora operates as a marketplace connecting independent vendors with buyers. Vendors are solely responsible for the accuracy of their product listings, pricing, stock, and fulfillment of orders. Vendora facilitates the transaction but is not the seller of record for vendor products.",
  },
  {
    title: "3. Accounts",
    content:
      "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. You must provide accurate information when registering as a buyer or vendor.",
  },
  {
    title: "4. Orders & Payment",
    content:
      "When you place an order, stock is reserved for the items in your cart at checkout. Prices are set by individual vendors and displayed in Algerian Dinar (DZ) unless otherwise stated. Order totals are final once confirmed, except where a cancellation or refund policy applies.",
  },
  {
    title: "5. Cancellations",
    content:
      "Orders may be cancelled by the buyer only while in PENDING status. Once a vendor confirms, ships, or delivers an order, cancellation is no longer available through the platform; buyers should contact the vendor or our support team directly.",
  },
  {
    title: "6. Vendor Subscriptions",
    content:
      "Vendors may subscribe to Basic, Standard, or Premium plans to increase their product listing limits. Subscription fees are billed on a recurring monthly basis and are non-refundable except as required by law.",
  },
  {
    title: "7. Prohibited Conduct",
    content:
      "Users may not list counterfeit, illegal, or restricted goods, misrepresent products, manipulate reviews, or attempt to circumvent platform fees or security measures.",
  },
  {
    title: "8. Limitation of Liability",
    content:
      "Vendora is not liable for indirect, incidental, or consequential damages arising from the use of the platform, including but not limited to disputes between buyers and vendors regarding product quality or delivery.",
  },
  {
    title: "9. Changes to These Terms",
    content:
      "We may update these Terms & Conditions from time to time. Continued use of Vendora after changes are posted constitutes acceptance of the revised terms.",
  },
  {
    title: "10. Contact",
    content:
      "For any questions about these Terms & Conditions, please reach out through our Contact page.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-2">
          Terms & Conditions
        </h1>
        <p className="text-gray-400 text-sm mb-10">Last updated: 2026</p>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-bold mb-2">{section.title}</h2>
              <p className="text-gray-600 leading-relaxed">{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
