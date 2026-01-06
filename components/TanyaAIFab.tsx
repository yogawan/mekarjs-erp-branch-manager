"use client";

import { MessageCircleQuestion } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

export default function TanyaAIFab() {
    const router = useRouter();
    const pathname = usePathname();

    // Don't show FAB on login page and tanya-ai page
    if (pathname === "/" || pathname === "/tanya-ai") {
        return null;
    }

    return (
        <button
            onClick={() => router.push("/tanya-ai")}
            className="fixed bottom-28 right-4 bg-gradient-to-r from-primary to-yellow-600 hover:from-yellow-600 hover:to-primary text-white px-6 py-4 rounded-full transition-all duration-300 flex items-center gap-3 group z-50 hover:scale-105"
            aria-label="Tanya AI"
        >
            <MessageCircleQuestion className="w-6 h-6 group-hover:rotate-12 transition-transform" />
            <span className="font-semibold">Tanya AI</span>
        </button>
    );
}
