// @/components/Sidebar.tsx
"use client";
import {
  Boxes,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  LineChart,
  Moon,
  Package,
  Settings,
  ShoppingCart,
  Shuffle,
  Sun,
  Truck,
  User,
  UserCog,
  Users,
  Warehouse,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";

interface MenuItem {
  label: string;
  icon: React.ElementType;
  href: string;
}

interface MenuSection {
  module: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    module: "Keuangan & Akuntansi",
    items: [
      {
        label: "Dashboard Keuangan",
        icon: LayoutDashboard,
        href: "/dashboard-keuangan",
      },
    ],
  },
  {
    module: "Pengadaan Material",
    items: [
      {
        label: "Kelola Pemasok Material",
        icon: Truck,
        href: "/kelola-pemasok-material",
      },
      {
        label: "Catat Pembelian Material",
        icon: FilePlus2,
        href: "/catat-pembelian",
      },
      {
        label: "Catat Permintaan Material",
        icon: LineChart,
        href: "/catat-permintaan-material",
      },
    ],
  },
  {
    module: "Penjualan & Pemesanan",
    items: [
      {
        label: "Kelola Pembeli Material",
        icon: Users,
        href: "/kelola-pembeli-material",
      },
      {
        label: "Catat Penjualan Material",
        icon: ShoppingCart,
        href: "/catat-penjualan",
      },
      {
        label: "Kelola Status Orderan",
        icon: ClipboardList,
        href: "/kelola-status-orderan-pembeli-material",
      },
    ],
  },
  {
    module: "Persediaan & Gudang",
    items: [
      { label: "Kelola Material", icon: Package, href: "/kelola-material" },
      { label: "Kelola Warehouse", icon: Warehouse, href: "/kelola-warehouse" },
      { label: "Kelola Inventory", icon: Boxes, href: "/kelola-inventory" },
      {
        label: "Lacak Perpindahan Inventory",
        icon: Shuffle,
        href: "/lacak-perpindahan-inventory",
      },
    ],
  },
  {
    module: "Sumber Daya Manusia",
    items: [
      { label: "Kelola Karyawan", icon: UserCog, href: "/kelola-karyawan" },
    ],
  },
  {
    module: "Manajemen Konten",
    items: [
      {
        label: "Manajemen Website",
        icon: Settings,
        href: "/sistem-manajemen-website",
      },
    ],
  },
  {
    module: "Pengguna & Profil",
    items: [
      {
        label: "Profil Kepala Cabang",
        icon: User,
        href: "/profil-kepala-cabang",
      },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const allMenuItems = menuSections.flatMap((section) => section.items);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-background text-foreground p-4 flex-col z-40 overflow-y-auto scrollbar-hide">
        {/* Header & Theme Toggle */}
        <div className="flex items-center justify-between mb-6 px-4">
          <div className="flex items-center gap-2">
            <Image
              src="/MekarJS.png"
              alt="MekarJS"
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
            <span className="font-bold text-sm tracking-wide text-foreground">
              MekarJS ERP
            </span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-full transition-colors hover:bg-primary/5"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5 text-text-secondary hover:text-primary" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-500 hover:text-yellow-600" />
            )}
          </button>
        </div>

        <nav className="flex flex-col gap-6">
          {menuSections.map((section) => (
            <div key={section.module}>
              <p className="px-4 mb-2 text-xs font-semibold tracking-wide text-text-secondary">
                {section.module}
              </p>

              <div className="flex flex-col gap-1">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-2 rounded-3xl transition-colors ${
                        isActive
                          ? "bg-primary text-white font-medium"
                          : "text-text-secondary hover:bg-primary/5 hover:text-primary"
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

      {/* Mobile Theme Toggle */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-full bg-background shadow-lg transition-colors hover:bg-primary/5"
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
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center min-w-[60px] px-3 py-2 rounded-2xl transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:bg-primary/5 hover:text-primary"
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
