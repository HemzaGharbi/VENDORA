export const metadata = {
  title: "Privacy Policy | Vendora",
  description: "How Vendora collects, uses, and protects your data.",
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    content:
      "We collect information you provide directly, such as your name, email, phone number, shipping addresses, and order history, as well as information generated through your use of the platform, such as products viewed or added to your wishlist.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "Your information is used to process orders, manage your account and cart, notify vendors of new orders, send order status updates, and improve the overall marketplace experience.",
  },
  {
    title: "3. Sharing With Vendors",
    content:
      "When you place an order, relevant details (such as your name, phone number, and shipping address) are shared with the vendor(s) fulfilling that order, solely for the purpose of processing and delivering it.",
  },
  {
    title: "4. Payment Information",
    content:
      "Payment details are processed through secure third-party payment providers. Vendora does not store your full card details on its own servers.",
  },
  {
    title: "5. Cookies & Local Storage",
    content:
      "We use local storage and similar technologies to keep you signed in and remember your cart between visits. You can clear this data at any time through your browser settings.",
  },
  {
    title: "6. Data Retention",
    content:
      "Order records are retained for as long as necessary to comply with legal obligations and to maintain accurate transaction history. Deleted products are removed from active listings but historical order data referencing them is preserved.",
  },
  {
    title: "7. Your Rights",
    content:
      "You may request access to, correction of, or deletion of your personal data at any time by contacting our support team, subject to any retention required for legal or accounting purposes.",
  },
  {
    title: "8. Security",
    content:
      "We apply reasonable technical and organizational measures to protect your data, including authentication and authorization checks on all account and order operations.",
  },
  {
    title: "9. Changes to This Policy",
    content:
      "We may update this Privacy Policy periodically. Significant changes will be communicated through the platform.",
  },
  {
    title: "10. Contact",
    content:
      "For any privacy-related questions or requests, please reach out through our Contact page.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-2">
          Privacy Policy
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
