"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@iconify/react";

export default function PageLoadingIndicator() {
    const pathname = usePathname();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Show loading when pathname changes
        setLoading(true);

        // Hide loading after a short delay to allow page to render
        const timer = setTimeout(() => {
            setLoading(false);
        }, 500);

        return () => clearTimeout(timer);
    }, [pathname]);

    if (!loading) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center min-h-screen bg-[#EEEEEE] bg-opacity-50 backdrop-blur-sm">
            <Icon
                icon="eos-icons:three-dots-loading"
                className="text-primary"
                width={80}
                height={80}
            />
        </div>
    );
}
