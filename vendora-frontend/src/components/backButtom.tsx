"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BackToPreviewPage() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  return (
    <button
      className="absolute left-[2cm] top-[2cm] flex items-center justify-center p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
      onClick={handleBack}
    >
      <ArrowLeft />
    </button>
  );
}
