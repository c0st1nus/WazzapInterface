"use client";

import dynamic from "next/dynamic";

// Динамическая загрузка компонента редиректа
const LastPageRedirect = dynamic(
  () => import("@/components/last-page-redirect"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-foreground/60">Загрузка...</p>
        </div>
      </div>
    ),
  },
);

export default function Home() {
  return (
    <>
      <LastPageRedirect />
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-foreground/60">Перенаправление...</p>
        </div>
      </div>
    </>
  );
}
