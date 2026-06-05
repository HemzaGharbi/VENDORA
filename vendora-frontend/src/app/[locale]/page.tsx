import { useTranslations } from "next-intl";
import Link from "next/link";


export default function HomePage() {
  const t = useTranslations("home");

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-black text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">{t("title")}</h1>
          <p className="text-xl mb-8 text-gray-300">{t("subtitle")}</p>
          <Link
            href="/products"
            className="bg-white text-black px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            {t("shopNow")}
          </Link>
        </div>
      </section>

      
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm text-center">
            <div className="text-4xl mb-4">🚚</div>
            <h3 className="text-lg font-semibold mb-2">{t("fastDelivery")}</h3>
            <p className="text-gray-500">{t("fastDeliveryDesc")}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-lg font-semibold mb-2">{t("securePayment")}</h3>
            <p className="text-gray-500">{t("securePaymentDesc")}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm text-center">
            <div className="text-4xl mb-4">⭐</div>
            <h3 className="text-lg font-semibold mb-2">
              {t("qualityProducts")}
            </h3>
            <p className="text-gray-500">{t("qualityProductsDesc")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
