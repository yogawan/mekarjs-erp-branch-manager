"use client";

import { logoutAction } from "@/lib/actions/auth";
import { LogOut } from "lucide-react";
import { useTransition } from "react";

export default function LogoutButton() {
    const [isPending, startTransition] = useTransition();

    const handleLogout = () => {
        startTransition(async () => {
            await logoutAction();
        });
    };

    return (
        <button
            onClick={handleLogout}
            disabled={isPending}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <LogOut className="w-5 h-5" />
            {isPending ? "Logging out..." : "Logout"}
        </button>
    );
}
