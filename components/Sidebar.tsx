// @/components/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import {
  MessageCircleQuestion,
  LayoutDashboard,
  Truck,
  FilePlus2,
  Users,
  ShoppingCart,
  Package,
  Warehouse,
  Boxes,
  LineChart,
  Shuffle,
  UserCog,
  ClipboardList,
  Settings,
  User,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

interface MenuItem {
  label: string;
  icon: React.ElementType;
}

interface MenuSection {
  module: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    module: "AI & Analitik",
    items: [{ label: "Tanya AI", icon: MessageCircleQuestion }],
  },
  {
    module: "Keuangan & Akuntansi",
    items: [{ label: "Dashboard Keuangan", icon: LayoutDashboard }],
  },
  {
    module: "Pengadaan Material",
    items: [
      { label: "Kelola Pemasok Material", icon: Truck },
      { label: "Catat Pembelian Material", icon: FilePlus2 },
      { label: "Catat Permintaan Material", icon: LineChart },
    ],
  },
  {
    module: "Penjualan & Pemesanan",
    items: [
      { label: "Kelola Pembeli Material", icon: Users },
      { label: "Catat Penjualan Material", icon: ShoppingCart },
      { label: "Kelola Status Orderan", icon: ClipboardList },
    ],
  },
  {
    module: "Persediaan & Gudang",
    items: [
      { label: "Kelola Material", icon: Package },
      { label: "Kelola Gudang", icon: Warehouse },
      { label: "Kelola Persediaan", icon: Boxes },
      { label: "Lacak Perpindahan Persediaan", icon: Shuffle },
    ],
  },
  {
    module: "Sumber Daya Manusia",
    items: [
      { label: "Kelola Karyawan", icon: UserCog },
      { label: "Absensi Karyawan", icon: UserCog },
    ],
  },
  {
    module: "Manajemen Konten",
    items: [{ label: "Manajemen Website", icon: Settings }],
  },
  {
    module: "Pengguna & Profil",
    items: [{ label: "Profil Kepala Cabang", icon: User }],
  },
];

// fungsi slug otomatis
const toHref = (label: string) =>
  "/" +
  label
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-");

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  // Flatten all menu items for bottom navbar
  const allMenuItems = menuSections.flatMap((section) => section.items);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-background text-foreground p-4 flex-col z-40 overflow-y-auto scrollbar-hide">
        {/* Theme Toggle */}
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-300 dark:hover:bg-gray-700"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5 text-text-secondary" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-500" />
            )}
          </button>
        </div>

        <nav className="flex flex-col gap-6">
          {menuSections.map((section) => (
            <div key={section.module}>
              <p className="px-4 mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                {section.module}
              </p>

              <div className="flex flex-col gap-1">
                {section.items.map((item) => {
                  const href = toHref(item.label);
                  const isActive =
                    pathname === href || pathname.startsWith(href + "/");

                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`flex items-center gap-3 px-4 py-2 rounded-3xl transition ${isActive
                        ? "bg-primary text-white font-medium"
                        : "text-text-secondary hover:bg-gray-300 dark:hover:bg-gray-700"
                        }`}
                    >
                      <item.icon className="w-5 h-5 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Mobile Theme Toggle - Fixed Top Right */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-background shadow-lg hover:bg-gray-300 dark:hover:bg-gray-700"
        >
          {theme === "light" ? (
            <Moon className="w-5 h-5 text-text-secondary" />
          ) : (
            <Sun className="w-5 h-5 text-yellow-500" />
          )}
        </button>
      </div>

      {/* Mobile Bottom Navbar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-gray-200 dark:border-gray-700 z-40 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-2 px-4 py-3 min-w-max">
          {allMenuItems.map((item) => {
            const href = toHref(item.label);
            const isActive =
              pathname === href || pathname.startsWith(href + "/");

            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center min-w-[60px] px-3 py-2 rounded-2xl transition ${isActive
                  ? "bg-primary text-white"
                  : "text-text-secondary hover:bg-gray-300 dark:hover:bg-gray-700"
                  }`}
                title={item.label}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span className="text-[10px] mt-1 truncate max-w-[60px]">
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
