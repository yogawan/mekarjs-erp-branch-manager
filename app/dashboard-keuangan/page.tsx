// @/app/dashboard-keuangan/page.tsx
"use client";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  CheckCircle,
  CreditCard,
  Eye,
  EyeOff,
  Package,
  Percent,
  ShoppingBag,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import PageLoadingIndicator from "@/components/PageLoadingIndicator";
import Sidebar from "@/components/Sidebar";
import {
  getFinanceCashflow,
  getFinanceExpenses,
  getFinanceIncome,
  getFinanceOverview,
  getFinancePayments,
} from "@/lib/actions/finance";
import type {
  FinanceCashflow,
  FinanceExpenses,
  FinanceIncome,
  FinanceOverview,
  FinancePayments,
} from "@/types/finance";

interface FinanceDateRange {
  startDate: string;
  endDate: string;
}

export default function DashboardKeuanganPage() {
  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [cashflow, setCashflow] = useState<FinanceCashflow | null>(null);
  const [payments, setPayments] = useState<FinancePayments | null>(null);
  const [income, setIncome] = useState<FinanceIncome | null>(null);
  const [expenses, setExpenses] = useState<FinanceExpenses | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<FinanceDateRange>({
    startDate: "",
    endDate: "",
  });
  const [activeDateRange, setActiveDateRange] = useState<FinanceDateRange>({
    startDate: "",
    endDate: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [accountNumber, setAccountNumber] = useState("");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const hasLoadedDataRef = useRef(false);
  const [showCurrency, setShowCurrency] = useState(() => {
    // Load from localStorage on initial render
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("isHide");
      return saved === null ? true : saved === "false";
    }
    return true;
  });

  // Save to localStorage whenever showCurrency changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("isHide", (!showCurrency).toString());
    }
  }, [showCurrency]);

  useEffect(() => {
    let isCancelled = false;

    async function fetchData() {
      if (hasLoadedDataRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setErrorMessage(null);

      try {
        const startDate = activeDateRange.startDate || undefined;
        const endDate = activeDateRange.endDate || undefined;
        const [overviewRes, cashflowRes, paymentsRes, incomeRes, expensesRes] =
          await Promise.all([
            getFinanceOverview(startDate, endDate),
            getFinanceCashflow(startDate, endDate),
            getFinancePayments(startDate, endDate),
            getFinanceIncome(startDate, endDate),
            getFinanceExpenses(startDate, endDate),
          ]);

        if (isCancelled) {
          return;
        }

        setOverview(overviewRes.data);
        setCashflow(cashflowRes.data);
        setPayments(paymentsRes.data);
        setIncome(incomeRes.data);
        setExpenses(expensesRes.data);
        hasLoadedDataRef.current = true;
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal memuat data dashboard keuangan",
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    fetchData();

    return () => {
      isCancelled = true;
    };
  }, [activeDateRange]);

  const handleApplyDateRange = () => {
    if (dateRange.startDate && dateRange.endDate) {
      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);

      if (start > end) {
        setErrorMessage(
          "Rentang tanggal tidak valid. Pastikan tanggal mulai tidak melebihi tanggal akhir.",
        );
        return;
      }
    }

    setErrorMessage(null);

    if (
      dateRange.startDate === activeDateRange.startDate &&
      dateRange.endDate === activeDateRange.endDate
    ) {
      setActiveDateRange({ ...dateRange });
      return;
    }

    setActiveDateRange({ ...dateRange });
  };

  const handleResetDateRange = () => {
    const clearedDateRange = {
      startDate: "",
      endDate: "",
    };

    setDateRange(clearedDateRange);
    setErrorMessage(null);

    setActiveDateRange(clearedDateRange);
  };

  const handleRetry = () => {
    setActiveDateRange((currentValue) => ({ ...currentValue }));
  };

  const handleWithdrawal = () => {
    // Dummy function - just show alert
    alert(
      `Penarikan berhasil!\nRekening: ${accountNumber}\nJumlah: ${formatCurrency(Number(withdrawalAmount))}`,
    );
    setShowModal(false);
    setAccountNumber("");
    setWithdrawalAmount("");
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    if (!showCurrency) {
      const digitCount = amount.toString().length;
      return `Rp ${"*".repeat(digitCount)}`;
    }
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const _formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format datetime
  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get payment status badge color
  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "settlement":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-red-100 text-red-800";
    }
  };

  if (loading) {
    return <PageLoadingIndicator />;
  }

  const hasActiveDateFilter = Boolean(
    activeDateRange.startDate || activeDateRange.endDate,
  );
  const activeDateFilterLabel = hasActiveDateFilter
    ? [
        activeDateRange.startDate
          ? `Mulai ${activeDateRange.startDate}`
          : "Tanpa tanggal mulai",
        activeDateRange.endDate
          ? `sampai ${activeDateRange.endDate}`
          : "tanpa tanggal akhir",
      ].join(" ")
    : "Menampilkan seluruh data keuangan";

  const renderDateRangeControls = () => (
    <div className="mb-6 rounded-3xl border border-card-border bg-background p-5">
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-primary/10 p-2.5">
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Filter Rentang Tanggal
            </h2>
            <p className="text-sm text-text-secondary">
              {activeDateFilterLabel}
            </p>
          </div>
        </div>
        {refreshing && (
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-b-transparent"></div>
            Memperbarui data...
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end">
        <div>
          <label
            htmlFor="finance-start-date"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Tanggal Mulai
          </label>
          <input
            id="finance-start-date"
            type="date"
            value={dateRange.startDate}
            onChange={(event) =>
              setDateRange((currentValue) => ({
                ...currentValue,
                startDate: event.target.value,
              }))
            }
            className="w-full rounded-2xl border border-card-border bg-card-bg px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={refreshing}
          />
        </div>

        <div>
          <label
            htmlFor="finance-end-date"
            className="mb-2 block text-sm font-medium text-text-secondary"
          >
            Tanggal Akhir
          </label>
          <input
            id="finance-end-date"
            type="date"
            value={dateRange.endDate}
            onChange={(event) =>
              setDateRange((currentValue) => ({
                ...currentValue,
                endDate: event.target.value,
              }))
            }
            className="w-full rounded-2xl border border-card-border bg-card-bg px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={refreshing}
          />
        </div>

        <button
          type="button"
          onClick={handleApplyDateRange}
          disabled={refreshing}
          className="rounded-full bg-primary px-5 py-3 font-medium text-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {refreshing ? "Memuat..." : "Terapkan"}
        </button>

        <button
          type="button"
          onClick={handleResetDateRange}
          disabled={refreshing}
          className="rounded-full border border-card-border px-5 py-3 font-medium text-foreground transition hover:bg-card-bg disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>
    </div>
  );

  if (!overview || !cashflow || !payments || !income || !expenses) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">
              Dashboard Keuangan
            </h1>
            <p className="text-text-secondary mt-1">
              Ringkasan lengkap keuangan cabang Anda
            </p>
          </div>

          {renderDateRangeControls()}

          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">
              Gagal memuat dashboard keuangan
            </p>
            <p className="mt-2 text-sm text-red-700">
              {errorMessage || "Data dashboard belum tersedia."}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">
            Dashboard Keuangan
          </h1>
          <p className="text-text-secondary mt-1">
            Ringkasan lengkap keuangan cabang Anda
          </p>
        </div>

        {renderDateRangeControls()}

        {errorMessage && (
          <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
            <p className="text-sm font-semibold">Terjadi kesalahan</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-3 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Overview Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between gap-6 mb-12">
            <div className="flex items-center gap-4">
              <h2 className="text-8xl font-medium text-foreground">
                {formatCurrency(overview.netProfit)},00
              </h2>
              <button
                type="button"
                onClick={() => setShowCurrency(!showCurrency)}
                className="p-3 hover:bg-background hover:opacity-80 rounded-full transition-colors"
                title={showCurrency ? "Sembunyikan angka" : "Tampilkan angka"}
              >
                {showCurrency ? (
                  <Eye className="w-8 h-8 text-text-secondary" />
                ) : (
                  <EyeOff className="w-8 h-8 text-text-secondary" />
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="bg-primary hover:opacity-90 text-foreground px-6 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3 group whitespace-nowrap"
            >
              <Wallet className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="font-semibold">Tarik ke Rekening</span>
            </button>
          </div>

          {/* Debit Cards */}

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <ArrowUpCircle className="w-6 h-6 text-primary" />
                </div>
                <p className="text-text-secondary text-sm">Total Pemasukan</p>
              </div>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(overview.totalIncome)}
              </p>
            </div>

            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <ArrowDownCircle className="w-6 h-6 text-primary" />
                </div>
                <p className="text-text-secondary text-sm">Total Pengeluaran</p>
              </div>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(overview.totalExpenses)}
              </p>
            </div>

            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Percent className="w-6 h-6 text-primary" />
                </div>
                <p className="text-text-secondary text-sm">Margin Keuntungan</p>
              </div>
              <p className="text-2xl font-bold text-primary">
                {overview.profitMargin}%
              </p>
            </div>
          </div>

          {/* Income & Expense Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Income Sources */}
            <div className="bg-background p-6 rounded-3xl border border-card-border">
              <h3 className="text-lg font-bold text-foreground mb-4">
                Sumber Pemasukan
              </h3>
              <div className="space-y-3">
                {overview.incomeSources.map((source, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        {source.source}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {source.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${source.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-xs text-text-secondary">
                      <span>{source.count} transaksi</span>
                      <span>{formatCurrency(source.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Expense Sources */}
            <div className="bg-background p-6 rounded-3xl border border-card-border">
              <h3 className="text-lg font-bold text-foreground mb-4">
                Sumber Pengeluaran
              </h3>
              <div className="space-y-3">
                {overview.expenseSources.map((source, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        {source.source}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {source.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${source.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-xs text-text-secondary">
                      <span>{source.count} transaksi</span>
                      <span>{formatCurrency(source.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment Analysis */}
          <div className="bg-background p-6 rounded-3xl border border-card-border">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Analisis Status Pembayaran
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Pending</p>
                <p className="text-lg font-bold text-primary">
                  {overview.paymentAnalysis.pending.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.pending.amount)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Settlement</p>
                <p className="text-lg font-bold text-primary">
                  {overview.paymentAnalysis.settlement.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.settlement.amount)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Cancel</p>
                <p className="text-lg font-bold text-text-secondary">
                  {overview.paymentAnalysis.cancel.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.cancel.amount)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Deny</p>
                <p className="text-lg font-bold text-text-secondary">
                  {overview.paymentAnalysis.deny.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.deny.amount)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Expire</p>
                <p className="text-lg font-bold text-text-secondary">
                  {overview.paymentAnalysis.expire.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.expire.amount)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-text-secondary mb-1">Failure</p>
                <p className="text-lg font-bold text-primary">
                  {overview.paymentAnalysis.failure.count}
                </p>
                <p className="text-xs text-text-muted">
                  {formatCurrency(overview.paymentAnalysis.failure.amount)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Cashflow Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Arus Kas (Cashflow)
          </h2>
          <div className="bg-background rounded-3xl border border-card-border overflow-hidden">
            <div className="p-6 bg-primary/5 border-b border-card-border">
              <p className="text-sm text-text-secondary">Saldo Akhir</p>
              <p className="text-3xl font-bold text-foreground">
                {formatCurrency(cashflow.finalBalance)}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                      Tipe Transaksi
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-text-muted uppercase tracking-wider">
                      Jumlah
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-text-muted uppercase tracking-wider">
                      Saldo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {cashflow.cashflow.map((transaction, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                    <tr key={index} className="hover:bg-background">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {formatDateTime(transaction.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            transaction.type.startsWith("PEMASUKAN")
                              ? "bg-primary/10 text-primary"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {transaction.type.startsWith("PEMASUKAN") ? (
                            <ArrowUpCircle className="w-3 h-3" />
                          ) : (
                            <ArrowDownCircle className="w-3 h-3" />
                          )}
                          {transaction.type}
                        </span>
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-primary`}
                      >
                        {transaction.type.startsWith("PEMASUKAN") ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-foreground">
                        {formatCurrency(transaction.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Payments Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Transaksi Pembayaran
          </h2>

          {/* Payment Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-background p-4 rounded-3xl border border-card-border">
              <p className="text-xs text-text-secondary mb-1">Total</p>
              <p className="text-xl font-bold text-foreground">
                {payments.summary.total}
              </p>
            </div>
            <div className="bg-background p-4 rounded-3xl border border-card-border">
              <p className="text-xs text-text-secondary mb-1">Pending</p>
              <p className="text-xl font-bold text-primary">
                {payments.summary.pending}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {formatCurrency(payments.summary.totalPendingAmount)}
              </p>
            </div>
            <div className="bg-background p-4 rounded-3xl border border-card-border">
              <p className="text-xs text-text-secondary mb-1">Settlement</p>
              <p className="text-xl font-bold text-primary">
                {payments.summary.settlement}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {formatCurrency(payments.summary.totalSettledAmount)}
              </p>
            </div>
            <div className="bg-background p-4 rounded-3xl border border-card-border">
              <p className="text-xs text-text-secondary mb-1">Failed</p>
              <p className="text-xl font-bold text-primary">
                {payments.summary.failed}
              </p>
            </div>
          </div>

          {/* Payment Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {payments.transactions.map((transaction) => (
              <div
                key={transaction._id}
                className="bg-background border border-card-border rounded-3xl p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <CreditCard className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {transaction.orderId}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {transaction.customer}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(
                      transaction.paymentStatus,
                    )}`}
                  >
                    {transaction.paymentStatus}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-secondary">Jumlah</span>
                    <span className="text-lg font-bold text-primary">
                      {formatCurrency(transaction.amount)}
                    </span>
                  </div>
                  {transaction.paymentType && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Metode Pembayaran
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {transaction.paymentType}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-secondary">
                      Status Order
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {transaction.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-card-border space-y-1">
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <Calendar className="w-3 h-3" />
                    <span>Order: {formatDateTime(transaction.date)}</span>
                  </div>
                  {transaction.settlementTime && (
                    <div className="flex items-center gap-2 text-xs text-primary">
                      <CheckCircle className="w-3 h-3" />
                      <span>
                        Settled: {formatDateTime(transaction.settlementTime)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Income Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Detail Pemasukan
          </h2>

          {/* Income Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">
                Total Pemasukan
              </p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(income.summary.totalIncome)}
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">Dari Penjualan</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(income.summary.totalFromSales)}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {income.summary.salesCount} transaksi
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">Dari Order</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(income.summary.totalFromOrders)}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {income.summary.ordersCount} transaksi
              </p>
            </div>
          </div>

          {/* Sales */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-foreground mb-3">
              Penjualan Langsung
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {income.sales.map((sale) => (
                <div
                  key={sale._id}
                  className="bg-background border border-card-border rounded-3xl p-6"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <ShoppingBag className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">
                        {sale.customer}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {formatDateTime(sale.date)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Jumlah
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {sale.quantity} unit
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Harga per Unit
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatCurrency(sale.unitPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-card-border">
                      <span className="text-sm font-medium text-text-secondary">
                        Total
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(sale.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Orders */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-3">
              Order yang Sudah Dibayar
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {income.orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-background border border-card-border rounded-3xl p-6"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground text-sm">
                        {order.orderId}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {order.customer}
                      </p>
                      <p className="text-xs text-text-muted mt-1">
                        {formatDateTime(order.date)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Jumlah
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {order.quantity} unit
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Metode Pembayaran
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {order.paymentType}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-card-border">
                      <span className="text-sm font-medium text-text-secondary">
                        Total
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Expenses Section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Detail Pengeluaran
          </h2>

          {/* Expense Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">
                Total Pengeluaran
              </p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(expenses.summary.totalExpenses)}
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm mb-1">Dari Pembelian</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(expenses.summary.totalFromPurchases)}
              </p>
              <p className="text-xs text-text-muted mt-1">
                {expenses.summary.purchasesCount} transaksi
              </p>
            </div>
          </div>

          {/* Purchases */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {expenses.purchases.map((purchase) => (
              <div
                key={purchase._id}
                className="bg-background border border-card-border rounded-3xl p-6"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">
                      {purchase.material}
                    </p>
                    <p className="text-xs text-text-secondary">
                      Supplier: {purchase.supplier}
                    </p>
                    <p className="text-xs text-text-muted mt-1">
                      {formatDateTime(purchase.date)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-secondary">Jumlah</span>
                    <span className="text-sm font-semibold text-foreground">
                      {purchase.quantity} {purchase.unit}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-secondary">
                      Harga per {purchase.unit}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(purchase.unitPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-card-border">
                    <span className="text-sm font-medium text-text-secondary">
                      Total
                    </span>
                    <span className="text-lg font-bold text-primary">
                      {formatCurrency(purchase.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
              {/* Modal Header */}
              <div className="bg-primary p-6 text-foreground">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-foreground/20 rounded-xl">
                      <Wallet className="w-6 h-6" />
                    </div>
                    <h3 className="text-white text-xl font-bold">
                      Tarik ke Rekening
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setAccountNumber("");
                      setWithdrawalAmount("");
                    }}
                    className="p-2 hover:bg-foreground/20 rounded-full transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Available Balance */}
                <div className="bg-primary/10 p-4 rounded-2xl border border-primary/30">
                  <p className="text-sm text-primary mb-1">Saldo Tersedia</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(overview?.netProfit || 0)}
                  </p>
                </div>

                {/* Account Number Input */}
                <div>
                  <label
                    htmlFor="field-825"
                    className="block text-sm font-medium text-text-secondary mb-2"
                  >
                    Nomor Rekening Tujuan
                  </label>
                  <input
                    id="field-825"
                    type="text"
                    value={accountNumber}
                    onChange={(e) =>
                      setAccountNumber(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Masukkan nomor rekening"
                    className="w-full px-4 py-3 border-2 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    maxLength={20}
                  />
                  <p className="text-xs text-text-muted mt-1">
                    Hanya angka, maksimal 20 digit
                  </p>
                </div>

                {/* Amount Input */}
                <div>
                  <label
                    htmlFor="field-845"
                    className="block text-sm font-medium text-text-secondary mb-2"
                  >
                    Jumlah Penarikan
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-medium">
                      Rp
                    </span>
                    <input
                      type="text"
                      value={withdrawalAmount}
                      onChange={(e) =>
                        setWithdrawalAmount(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="0"
                      className="w-full pl-12 pr-4 py-3 border-2 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    />
                  </div>
                  {withdrawalAmount && (
                    <p className="text-xs text-text-secondary mt-1">
                      {formatCurrency(Number(withdrawalAmount))}
                    </p>
                  )}
                </div>

                {/* Info Box */}
                <div className="bg-primary/10 border border-primary/30 rounded-2xl p-4">
                  <p className="text-xs text-primary">
                    <strong>Catatan:</strong> Ini adalah fitur dummy untuk
                    demonstrasi. Tidak ada transaksi yang sebenarnya akan
                    diproses.
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 bg-background flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setAccountNumber("");
                    setWithdrawalAmount("");
                  }}
                  className="flex-1 px-6 py-3 bg-background text-foreground rounded-2xl hover:opacity-80 transition font-medium"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleWithdrawal}
                  disabled={
                    !accountNumber ||
                    !withdrawalAmount ||
                    Number(withdrawalAmount) <= 0
                  }
                  className="flex-1 px-6 py-3 bg-primary text-foreground rounded-2xl hover:opacity-90 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Wallet className="w-5 h-5" />
                  Tarik Dana
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
