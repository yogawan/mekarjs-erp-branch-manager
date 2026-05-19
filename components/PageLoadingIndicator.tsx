// @/components/PageLoadingIndicator.tsx
"use client";

import { Icon } from "@iconify/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";

export default function PageLoadingIndicator() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const prevPathname = useRef<string | null>(null);

  useEffect(() => {
    // Skip the very first mount (no previous pathname yet)
    if (prevPathname.current === null) {
      prevPathname.current = pathname;
      return;
    }

    // Only show loading when pathname actually changes
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      setLoading(true);

      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);

      return () => clearTimeout(timer);
    }
  });

  if (!loading) return null;

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Icon
            icon="eos-icons:three-dots-loading"
            className="text-primary mx-auto mb-4"
            width={200}
            height={200}
          />
        </div>
      </main>
    </div>
  );
}
