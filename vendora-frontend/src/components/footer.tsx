"use client";

import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { FaFacebook } from "react-icons/fa";
import { BsInstagram } from "react-icons/bs";

export default function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();

  const year = new Date().getFullYear();

  return (
    <footer className="bg-black text-zinc-300 mt-20 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-extrabold text-amber-400 mb-3">
              VENDORA <span className="text-white">DZ OFFICIEL</span>
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
              {t("tagline")}
            </p>

            <div className="flex items-center gap-4 mt-5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="text-zinc-400 hover:text-amber-400 transition"
              >
                <FaFacebook size={20} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-zinc-400 hover:text-amber-400 transition"
              >
                <BsInstagram size={20} />
              </a>
              <a
                href="mailto:contact@vendora.dz"
                aria-label="Email"
                className="text-zinc-400 hover:text-amber-400 transition"
              >
                <Mail size={20} />
              </a>
              <a
                href="tel:+213000000000"
                aria-label="Phone"
                className="text-zinc-400 hover:text-amber-400 transition"
              >
                <Phone size={20} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">
              {t("company")}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href={`/${locale}/how-it-works`}
                  className="hover:text-amber-400 transition"
                >
                  {t("howItWorks")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/buyer-protection`}
                  className="hover:text-amber-400 transition"
                >
                  {t("buyerProtection")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/products`}
                  className="hover:text-amber-400 transition"
                >
                  {t("categories")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/orders`}
                  className="hover:text-amber-400 transition"
                >
                  {t("orderTracking")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">
              {t("support")}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href={`/${locale}/contact`}
                  className="hover:text-amber-400 transition"
                >
                  {t("contactUs")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/faq`}
                  className="hover:text-amber-400 transition"
                >
                  {t("faq")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/terms`}
                  className="hover:text-amber-400 transition"
                >
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/privacy`}
                  className="hover:text-amber-400 transition"
                >
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-zinc-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>
            © {year} VENDORA DZ. {t("rightsReserved")}
          </p>
          <p>{t("madeIn")}</p>
        </div>
      </div>
    </footer>
  );
}
