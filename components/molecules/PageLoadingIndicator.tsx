// @/components/PageLoadingIndicator.tsx
"use client";

import { Icon } from "@iconify/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
  }, [pathname]);

  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-base-100/50 backdrop-blur-sm">
      <Icon
        icon="eos-icons:three-dots-loading"
        className="text-primary"
        width={150}
        height={150}
      />
    </div>
  );
}
