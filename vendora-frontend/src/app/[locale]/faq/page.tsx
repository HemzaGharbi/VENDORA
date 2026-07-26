"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "How do I place an order?",
    answer:
      "Browse products, add the items you want to your cart (choosing size/color if the product has variants), then go to your cart and click Checkout. Select a shipping address and confirm your order.",
  },
  {
    question: "Can I cancel an order?",
    answer:
      "Yes, as long as the order is still in PENDING status. Go to your Orders page and click Cancel next to the order. Stock is automatically returned once cancelled.",
  },
  {
    question: "How do I track my order?",
    answer:
      "Your Orders page shows the live status of every order: Pending, Confirmed, Shipped, Delivered, or Cancelled. The vendor updates this status as your order progresses.",
  },
  {
    question: "How do I become a vendor on Vendora?",
    answer:
      "Sign up for an account and select the Vendor role during registration. You'll get access to your own vendor dashboard where you can add products, manage stock, and track sales.",
  },
  {
    question: "Is there a limit to how many products I can list as a vendor?",
    answer:
      "Yes, product limits depend on your subscription plan. Free accounts can list up to 3 products, while paid plans (Basic, Standard, Premium) unlock higher or unlimited listings.",
  },
  {
    question: "What payment methods are supported?",
    answer:
      "Payment options depend on the vendor and region. Check the checkout page for the available options at the time of your purchase.",
  },
  {
    question: "What if the product I received doesn't match its description?",
    answer:
      "Reach out through our Contact page with your order number and details. Our team will look into it together with the vendor as part of our Buyer Protection policy.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-4">
          Frequently Asked Questions
        </h1>
        <p className="text-gray-600 text-lg mb-12">
          Everything you need to know about shopping and selling on Vendora.
        </p>

        <div className="space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="border border-gray-200 rounded-2xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left px-6 py-4 hover:bg-gray-50 transition"
                >
                  <span className="font-semibold">{faq.question}</span>
                  <ChevronDown
                    size={20}
                    className={`text-amber-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
