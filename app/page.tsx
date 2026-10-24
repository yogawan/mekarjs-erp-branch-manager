// @/app/page.tsx
"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import LoginForm from "@/components/organisms/LoginForm";
import { useTheme } from "@/contexts/ThemeContext";

export default function LoginPage() {
  const { theme, toggleTheme } = useTheme();

  const branches = [
    {
      name: "Cabang 1",
      profit: 972512128,
      dailyChange: 25000000,
    },
    {
      name: "Cabang 2",
      profit: 998128512,
      dailyChange: -15000000,
    },
    {
      name: "Cabang 3",
      profit: 899512256,
      dailyChange: 42000000,
    },
  ];

  const _currencies = [
    { code: "SGD", flag: "🇸🇬", name: "Singapore Dollar" },
    { code: "IDR", flag: "🇮🇩", name: "Indonesian Rupiah" },
    { code: "MYR", flag: "🇲🇾", name: "Malaysian Ringgit" },
    { code: "USD", flag: "🇺🇸", name: "US Dollar" },
  ];

  const [showSplash, setShowSplash] = useState(true);
  const [currentBranchIndex, setCurrentBranchIndex] = useState(0);
  const [_showProfit, _setShowProfit] = useState(true);
  const [selectedCurrency, _setSelectedCurrency] = useState("IDR");
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({
    IDR: 1,
    SGD: 0.000086,
    MYR: 0.00029,
    USD: 0.000063,
  });

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBranchIndex((prev) => (prev + 1) % branches.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchExchangeRates = async () => {
      try {
        const response = await fetch(
          "https://hexarate.paikama.co/api/rates/latest/IDR",
        );
        const data = await response.json();

        if (data?.data) {
          setExchangeRates({
            IDR: 1,
            SGD: data.data.SGD || 0.000086,
            MYR: data.data.MYR || 0.00029,
            USD: data.data.USD || 0.000063,
          });
        }
      } catch (error) {
        console.error("Failed to fetch exchange rates:", error);
      }
    };

    fetchExchangeRates();
    // Refresh rates every 5 minutes
    const rateInterval = setInterval(fetchExchangeRates, 300000);
    return () => clearInterval(rateInterval);
  }, []);

  const currentBranch = branches[currentBranchIndex];
  const _isPositive = currentBranch.dailyChange >= 0;

  const _formatCurrency = (amount: number) => {
    const convertedAmount = amount * (exchangeRates[selectedCurrency] || 1);

    return new Intl.NumberFormat(
      selectedCurrency === "IDR" ? "id-ID" : "en-US",
      {
        style: "currency",
        currency: selectedCurrency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      },
    ).format(convertedAmount);
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-background"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Image
                src="/MekarJS.png"
                alt="MekarJS"
                width={240}
                height={240}
                className="h-60 w-60 object-contain"
                priority
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen grid md:grid-cols-2 overflow-hidden">
        {/* Dark Mode Toggle - Fixed Position */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="fixed top-6 right-6 z-50"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-3 bg-card-bg rounded-full shadow-lg hover:shadow-xl transition-all border border-card-border"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-6 h-6 text-text-secondary" />
            ) : (
              <Sun className="w-6 h-6 text-yellow-500" />
            )}
          </motion.button>
        </motion.div>

        {/* Left - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-background flex items-center justify-center px-4 py-8 relative"
        >
          {/* Animated Background Gradient */}
          <motion.div
            animate={{
              background: [
                "radial-gradient(circle at 20% 50%, rgba(255, 187, 0, 0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 80% 50%, rgba(255, 187, 0, 0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 20% 50%, rgba(255, 187, 0, 0.1) 0%, transparent 50%)",
              ],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 pointer-events-none"
          />

          <div className="w-full max-w-md relative z-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-left mb-8"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                className="mb-3"
              >
                <Image
                  src="/MekarJS.png"
                  alt="MekarJS"
                  width={96}
                  height={96}
                  className="h-24 w-24 object-contain"
                />
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-text-secondary text-lg mb-3"
              >
                <i>MekarJS ERP System</i>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-5xl font-medium text-foreground dark:text-foreground mb-1"
              >
                Masuk dan kelola bisnis anda dengan mudah
              </motion.h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <LoginForm />
            </motion.div>

            {/* Net Profit Display */}
            {/* <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-6 bg-card-bg border border-card-border dark:bg-card-bg dark:border-card-border rounded-2xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <motion.div
                  key={currentBranchIndex}
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 0.5 }}
                >
                  {isPositive ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                </motion.div>
                <div>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentBranch.name}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.3 }}
                      className="text-sm font-bold text-foreground block"
                    >
                      {currentBranch.name}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-xs text-text-secondary">
                    Net Profit Bulan Ini
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  className="px-2 py-1 text-xs font-medium bg-card-bg border border-green-300 dark:border-green-700 rounded-lg hover:bg-green-50 dark:hover:bg-gray-700 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 text-foreground"
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.flag} {currency.code}
                    </option>
                  ))}
                </select>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowProfit(!showProfit)}
                  className="p-1 hover:bg-green-100 rounded-lg transition dark:hover:bg-green-900/30"
                >
                  {showProfit ? (
                    <Eye className="w-5 h-5 text-text-secondary" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-text-secondary" />
                  )}
                </motion.button>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentBranchIndex}-${showProfit}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-4xl font-medium text-green-700 mb-3 dark:text-green-400">
                  {showProfit
                    ? formatCurrency(currentBranch.profit)
                    : "Rp. ***.***.***"}
                </div>
                <div
                  className={`flex items-center gap-1 text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}
                >
                  <span>{isPositive ? "+" : ""}</span>
                  <span className="font-semibold">
                    {showProfit
                      ? formatCurrency(Math.abs(currentBranch.dailyChange))
                      : "Rp. **.***.***"}
                  </span>
                  <span className="text-text-secondary">hari ini</span>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-text-muted">Update setiap 3 detik</p>
              <div className="flex gap-1">
                {branches.map((_, index) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                    key={index}
                    className={`h-1.5 rounded-full transition-all ${
                      index === currentBranchIndex
                        ? "w-6 bg-green-600"
                        : "w-1.5 bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div> */}

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-8 text-center text-sm text-text-muted"
            >
              <motion.p
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                © 2025 PT. Mekar Jaya Sejahtera
              </motion.p>
            </motion.div>
          </div>
        </motion.div>

        {/* Right - Image */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative m-4 h-64 overflow-hidden rounded-3xl sm:h-80 md:h-auto"
        >
          <motion.div
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            <Image
              src="/assets/exacavator.webp"
              alt="MekarJS ERP"
              fill
              className="object-cover"
              priority
            />
            {/* Overlay Gradient */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
            />

            {/* Floating Text */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="absolute bottom-4 left-4 right-4 text-white sm:bottom-6 sm:left-6 sm:right-6 md:bottom-12 md:left-12 md:right-12"
            >
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="text-lg font-bold mb-1 sm:text-2xl sm:mb-2 md:text-3xl md:mb-3"
              >
                Kelola Bisnis Anda dengan Mudah
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="text-xs text-gray-200 sm:text-sm md:text-lg"
              >
                Sistem ERP milik PT. Mekar Jaya Sejahtera terintegrasi untuk
                manajemen cabang yang efisien
              </motion.p>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* <Footer /> */}
      </div>
    </>
  );
}
