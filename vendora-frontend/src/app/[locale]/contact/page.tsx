"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";

const WHATSAPP_NUMBER = "213000000000";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !message.trim()) {
      toast.error("Please fill in your name and message");
      return;
    }

    const text = `Hello Vendora, my name is ${name}.\n\n${message}`;
    const encodedText = encodeURIComponent(text);

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-amber-500 mb-4">Contact Us</h1>
        <p className="text-gray-600 text-lg mb-12 max-w-2xl">
          Questions about an order, a vendor account, or anything else? Send us
          a message on WhatsApp and we will reply as soon as possible.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-6">
            <div className="flex items-start gap-3">
              <MessageCircle size={20} className="text-amber-500 mt-1" />
              <div>
                <p className="font-semibold">WhatsApp</p>
                <p className="text-gray-600 text-sm">+{WHATSAPP_NUMBER}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={20} className="text-amber-500 mt-1" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-gray-600 text-sm">contact@vendora.dz</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone size={20} className="text-amber-500 mt-1" />
              <div>
                <p className="font-semibold">Phone</p>
                <p className="text-gray-600 text-sm">+213 00 00 00 00</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={20} className="text-amber-500 mt-1" />
              <div>
                <p className="font-semibold">Location</p>
                <p className="text-gray-600 text-sm">Algiers, Algeria</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
                placeholder="How can we help?"
              />
            </div>
            <button
              type="submit"
              className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition"
            >
              <MessageCircle size={20} />
              Send via WhatsApp
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
