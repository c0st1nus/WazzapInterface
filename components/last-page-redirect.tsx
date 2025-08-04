"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export const LastPageRedirect: React.FC = () => {
  const router = useRouter();

  useEffect(() => {
    const lastPage = localStorage.getItem("wazzap_last_page");

    // Если есть сохраненная страница и это не логин, переходим на неё
    if (lastPage && lastPage !== "/login" && lastPage !== "/") {
      router.replace(lastPage);
    } else {
      // Если нет сохраненной страницы, переходим на чат
      router.replace("/chat");
    }
  }, [router]);

  return null;
};

export default LastPageRedirect;
