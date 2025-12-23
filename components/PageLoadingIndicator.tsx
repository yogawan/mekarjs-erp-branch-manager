// @/components/PageLoadingIndicator.tsx
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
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
