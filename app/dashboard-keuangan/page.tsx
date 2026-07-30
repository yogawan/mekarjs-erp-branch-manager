"use client";

import {
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  LoaderCircle,
  type LucideIcon,
  Package,
  Percent,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import PageLoadingIndicator from "@/components/molecules/PageLoadingIndicator";
import Sidebar from "@/components/organisms/Sidebar";
import {
  getFinanceAnalytics,
  getFinanceCashflow,
  getFinanceExpenses,
  getFinanceIncome,
  getFinanceOverview,
  getFinancePayments,
} from "@/lib/actions/finance";
import type {
  FinanceAnalyticsData,
  FinanceAnalyticsGroupBy,
  FinanceAnalyticsTimeframe,
  FinanceCashflow,
  FinanceExpenses,
  FinanceIncome,
  FinanceOverview,
  FinancePayments,
  FinanceType,
  PaymentAnalysis,
} from "@/types/finance";

type FinanceDetailState =
  | { kind: "overview"; data: FinanceOverview }
  | { kind: "cashflow"; data: FinanceCashflow }
  | { kind: "payments"; data: FinancePayments }
  | { kind: "income"; data: FinanceIncome }
  | { kind: "expenses"; data: FinanceExpenses };

const timeframeOptions: Array<{
  value: FinanceAnalyticsTimeframe;
  label: string;
  description: string;
}> = [
  { value: "7d", label: "7 Hari", description: "Minggu ini" },
  { value: "30d", label: "30 Hari", description: "Bulan berjalan" },
  { value: "90d", label: "90 Hari", description: "Kuartal terakhir" },
  { value: "1yr", label: "1 Tahun", description: "12 bulan terakhir" },
];

const groupByOptions: Array<{
  value: FinanceAnalyticsGroupBy;
  label: string;
}> = [
  { value: "day", label: "Harian" },
  { value: "week", label: "Mingguan" },
  { value: "month", label: "Bulanan" },
];

const detailTabs: Array<{
  type: FinanceType;
  label: string;
  description: string;
}> = [
  {
    type: "overview",
    label: "Ringkasan",
    description: "Komposisi pemasukan, pengeluaran, dan profit margin.",
  },
  {
    type: "cashflow",
    label: "Arus Kas",
    description: "Pergerakan saldo terbaru dari transaksi cabang.",
  },
  {
    type: "payments",
    label: "Pembayaran",
    description: "Status pembayaran customer dan transaksi terakhir.",
  },
  {
    type: "income",
    label: "Pemasukan",
    description: "Penjualan langsung dan order yang sudah settled.",
  },
  {
    type: "expenses",
    label: "Pengeluaran",
    description: "Pembelian material dan total biaya cabang.",
  },
];

const paymentSummaryItems: Array<{
  key: keyof PaymentAnalysis;
  label: string;
  accentClassName: string;
}> = [
  {
    key: "pending",
    label: "Pending",
    accentClassName: "bg-amber-100 text-amber-700",
  },
  {
    key: "settlement",
    label: "Settlement",
    accentClassName: "bg-emerald-100 text-emerald-700",
  },
  {
    key: "cancel",
    label: "Cancel",
    accentClassName: "bg-slate-200 text-slate-700",
  },
  {
    key: "deny",
    label: "Deny",
    accentClassName: "bg-slate-200 text-slate-700",
  },
  {
    key: "expire",
    label: "Expire",
    accentClassName: "bg-rose-100 text-rose-700",
  },
  {
    key: "failure",
    label: "Failure",
    accentClassName: "bg-rose-100 text-rose-700",
  },
];

function SectionShell({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-card-border bg-background p-6">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  icon: Icon,
  title,
  value,
  footnote,
  accentClassName,
}: {
  icon: LucideIcon;
  title: string;
  value: ReactNode;
  footnote: string;
  accentClassName: string;
}) {
  return (
    <div className="rounded-3xl border border-card-border bg-background p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-text-secondary">{title}</p>
          <div className="mt-2 text-2xl font-semibold text-foreground">
            {value}
          </div>
        </div>
        <div className={`rounded-2xl p-3 ${accentClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-xs text-text-muted">{footnote}</p>
    </div>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-3xl border border-dashed border-card-border bg-background px-6 py-12 text-center">
      <div className="flex flex-col items-center gap-3 text-text-secondary">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm">{label}</p>
      </div>
    </div>
  );
}

function EmptyBlock({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-card-border bg-background px-6 py-10 text-center">
      <p className="text-base font-semibold text-foreground">{title}</p>
      <p className="mt-2 text-sm text-text-secondary">{description}</p>
    </div>
  );
}

function formatDateValue(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRangeFromTimeframe(timeframe: FinanceAnalyticsTimeframe) {
  const daySpanMap: Record<FinanceAnalyticsTimeframe, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "1yr": 365,
  };

  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (daySpanMap[timeframe] - 1));

  return {
    startDate: formatDateValue(startDate),
    endDate: formatDateValue(endDate),
  };
}

function getPaymentStatusColor(status: string) {
  switch (status) {
    case "settlement":
      return "bg-emerald-100 text-emerald-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-slate-200 text-slate-700";
  }
}

function getChartHeight(value: number, maxValue: number) {
  if (maxValue <= 0) {
    return 8;
  }

  return Math.max(8, (Math.abs(value) / maxValue) * 100);
}

export default function DashboardKeuanganPage() {
  const [analytics, setAnalytics] = useState<FinanceAnalyticsData | null>(null);
  const [detail, setDetail] = useState<FinanceDetailState | null>(null);
  const [analyticsQuery, setAnalyticsQuery] = useState<{
    timeframe: FinanceAnalyticsTimeframe;
    groupBy: FinanceAnalyticsGroupBy;
  }>({
    timeframe: "30d",
    groupBy: "month",
  });
  const [detailQuery, setDetailQuery] = useState<{
    timeframe: FinanceAnalyticsTimeframe;
    type: FinanceType;
  }>({
    timeframe: "30d",
    type: "overview",
  });
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [showCurrency, setShowCurrency] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("isHide");
      return saved === null ? true : saved === "false";
    }

    return true;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("isHide", (!showCurrency).toString());
    }
  }, [showCurrency]);

  useEffect(() => {
    let isCancelled = false;

    async function loadAnalytics() {
      setAnalyticsLoading(true);
      setAnalyticsError(null);

      try {
        const response = await getFinanceAnalytics(
          analyticsQuery.timeframe,
          analyticsQuery.groupBy,
          "Asia/Jakarta",
        );

        if (isCancelled) {
          return;
        }

        setAnalytics(response.data);
      } catch (error) {
        if (!isCancelled) {
          setAnalyticsError(
            error instanceof Error
              ? error.message
              : "Gagal memuat analytics keuangan",
          );
        }
      } finally {
        if (!isCancelled) {
          setAnalyticsLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      isCancelled = true;
    };
  }, [analyticsQuery]);

  useEffect(() => {
    let isCancelled = false;

    async function loadDetail() {
      const { startDate, endDate } = getDateRangeFromTimeframe(
        detailQuery.timeframe,
      );

      setDetailLoading(true);
      setDetailError(null);
      setDetail(null);

      try {
        let nextDetail: FinanceDetailState;

        switch (detailQuery.type) {
          case "overview": {
            const response = await getFinanceOverview(startDate, endDate);
            nextDetail = { kind: "overview", data: response.data };
            break;
          }
          case "cashflow": {
            const response = await getFinanceCashflow(startDate, endDate);
            nextDetail = { kind: "cashflow", data: response.data };
            break;
          }
          case "payments": {
            const response = await getFinancePayments(startDate, endDate);
            nextDetail = { kind: "payments", data: response.data };
            break;
          }
          case "income": {
            const response = await getFinanceIncome(startDate, endDate);
            nextDetail = { kind: "income", data: response.data };
            break;
          }
          case "expenses": {
            const response = await getFinanceExpenses(startDate, endDate);
            nextDetail = { kind: "expenses", data: response.data };
            break;
          }
          default:
            throw new Error("Tipe detail keuangan tidak dikenali");
        }

        if (isCancelled) {
          return;
        }

        setDetail(nextDetail);
      } catch (error) {
        if (!isCancelled) {
          setDetailError(
            error instanceof Error
              ? error.message
              : "Gagal memuat detail keuangan",
          );
        }
      } finally {
        if (!isCancelled) {
          setDetailLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      isCancelled = true;
    };
  }, [detailQuery]);

  const formatCurrency = (amount: number) => {
    if (!showCurrency) {
      const roundedAmount = Math.abs(Math.round(amount));
      const digitCount = Math.max(1, roundedAmount.toString().length);
      const sign = amount < 0 ? "-" : "";
      return `Rp ${sign}${"*".repeat(digitCount)}`;
    }

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDateTime = (value: string) => {
    return new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const timeframe = analyticsQuery.timeframe;
  const groupBy = analyticsQuery.groupBy;
  const detailType = detailQuery.type;

  const handleRefresh = () => {
    setAnalyticsQuery((currentValue) => ({ ...currentValue }));
    setDetailQuery((currentValue) => ({ ...currentValue }));
  };

  const handleTimeframeChange = (nextTimeframe: FinanceAnalyticsTimeframe) => {
    setAnalyticsQuery((currentValue) => ({
      ...currentValue,
      timeframe: nextTimeframe,
    }));
    setDetailQuery((currentValue) => ({
      ...currentValue,
      timeframe: nextTimeframe,
    }));
  };

  const handleGroupByChange = (nextGroupBy: FinanceAnalyticsGroupBy) => {
    setAnalyticsQuery((currentValue) => ({
      ...currentValue,
      groupBy: nextGroupBy,
    }));
  };

  const handleDetailTypeChange = (nextType: FinanceType) => {
    setDetailQuery((currentValue) => ({
      ...currentValue,
      type: nextType,
    }));
  };

  const activeTimeframe =
    timeframeOptions.find((option) => option.value === timeframe) ??
    timeframeOptions[1];
  const activeGroupBy =
    groupByOptions.find((option) => option.value === groupBy) ??
    groupByOptions[2];
  const activeDetailTab =
    detailTabs.find((tab) => tab.type === detailType) ?? detailTabs[0];
  const { startDate, endDate } = getDateRangeFromTimeframe(
    detailQuery.timeframe,
  );
  const isInitialLoading =
    !analytics && !detail && (analyticsLoading || detailLoading);
  const isRefreshing = analyticsLoading || detailLoading;
  const chartMaxValue = analytics
    ? Math.max(
        1,
        ...analytics.chart.flatMap((item) => [
          item.grossRevenue,
          item.purchaseExpense,
          Math.abs(item.netProfit),
        ]),
      )
    : 1;

  const renderOverviewDetail = (overview: FinanceOverview) => {
    const recentMonthlyData = overview.monthlyData.slice(-6).reverse();

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            icon={ArrowUpCircle}
            title="Total Pemasukan"
            value={formatCurrency(overview.totalIncome)}
            footnote="Akumulasi pemasukan dari rentang detail aktif."
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            icon={ArrowDownCircle}
            title="Total Pengeluaran"
            value={formatCurrency(overview.totalExpenses)}
            footnote="Akumulasi biaya pembelian material cabang."
            accentClassName="bg-rose-100 text-rose-700"
          />
          <MetricCard
            icon={Wallet}
            title="Laba Bersih"
            value={formatCurrency(overview.netProfit)}
            footnote="Selisih total pemasukan dan total pengeluaran."
            accentClassName="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            icon={Percent}
            title="Margin Keuntungan"
            value={`${overview.profitMargin.toFixed(1)}%`}
            footnote="Persentase profit terhadap total pemasukan."
            accentClassName="bg-amber-100 text-amber-700"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-3xl border border-card-border bg-background p-5">
            <h3 className="text-lg font-semibold text-foreground">
              Sumber Pemasukan
            </h3>
            <div className="mt-4 space-y-4">
              {overview.incomeSources.length > 0 ? (
                overview.incomeSources.map((source) => (
                  <div key={`${source.source}-${source.count}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {source.source}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {source.count} transaksi
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {source.percentage.toFixed(1)}%
                        </p>
                        <p className="text-xs text-text-secondary">
                          {formatCurrency(source.amount)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-background">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{
                          width: `${Math.min(100, source.percentage)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyBlock
                  title="Belum ada sumber pemasukan"
                  description="Data pemasukan tidak tersedia pada rentang yang dipilih."
                />
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-card-border bg-background p-5">
            <h3 className="text-lg font-semibold text-foreground">
              Sumber Pengeluaran
            </h3>
            <div className="mt-4 space-y-4">
              {overview.expenseSources.length > 0 ? (
                overview.expenseSources.map((source) => (
                  <div key={`${source.source}-${source.count}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {source.source}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {source.count} transaksi
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {source.percentage.toFixed(1)}%
                        </p>
                        <p className="text-xs text-text-secondary">
                          {formatCurrency(source.amount)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-background">
                      <div
                        className="h-2 rounded-full bg-rose-500"
                        style={{
                          width: `${Math.min(100, source.percentage)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyBlock
                  title="Belum ada sumber pengeluaran"
                  description="Data pengeluaran tidak tersedia pada rentang yang dipilih."
                />
              )}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
          <div className="border-b border-card-border px-5 py-4">
            <h3 className="text-lg font-semibold text-foreground">
              Ringkasan Bulanan Terbaru
            </h3>
            <p className="text-sm text-text-secondary">
              Enam periode terbaru dari endpoint finance overview.
            </p>
          </div>
          {recentMonthlyData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Periode
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Total Pemasukan
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Total Pengeluaran
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Laba Bersih
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {recentMonthlyData.map((item) => (
                    <tr key={`${item.month}-${item.year}`}>
                      <td className="px-5 py-4 text-sm font-medium text-foreground">
                        {item.month} {item.year}
                      </td>
                      <td className="px-5 py-4 text-right text-sm text-foreground">
                        {formatCurrency(item.income.total)}
                      </td>
                      <td className="px-5 py-4 text-right text-sm text-foreground">
                        {formatCurrency(item.expenses.total)}
                      </td>
                      <td className="px-5 py-4 text-right text-sm font-semibold text-foreground">
                        {formatCurrency(item.netProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyBlock
                title="Belum ada data bulanan"
                description="Endpoint overview belum mengembalikan ringkasan bulanan untuk rentang ini."
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCashflowDetail = (cashflow: FinanceCashflow) => {
    const recentTransactions = cashflow.cashflow.slice(0, 8);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MetricCard
            icon={Wallet}
            title="Saldo Akhir"
            value={formatCurrency(cashflow.finalBalance)}
            footnote="Saldo kumulatif berdasarkan transaksi cashflow terbaru."
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            icon={BarChart3}
            title="Jumlah Transaksi"
            value={cashflow.cashflow.length}
            footnote="Total pergerakan kas pada rentang detail aktif."
            accentClassName="bg-slate-200 text-slate-700"
          />
        </div>

        {recentTransactions.length > 0 ? (
          <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="border-b border-card-border px-5 py-4">
              <h3 className="text-lg font-semibold text-foreground">
                Transaksi Arus Kas Terbaru
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Tanggal
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Tipe
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Jumlah
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Saldo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {recentTransactions.map((transaction) => {
                    const isIncome = transaction.type
                      .toUpperCase()
                      .includes("PEMASUKAN");

                    return (
                      <tr
                        key={`${transaction.date}-${transaction.type}-${transaction.balance}`}
                      >
                        <td className="px-5 py-4 text-sm text-foreground">
                          {formatDateTime(transaction.date)}
                        </td>
                        <td className="px-5 py-4 text-sm text-foreground">
                          <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 font-medium">
                            {isIncome ? (
                              <ArrowUpCircle className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <ArrowDownCircle className="h-4 w-4 text-rose-600" />
                            )}
                            {transaction.type}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right text-sm font-semibold text-foreground">
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </td>
                        <td className="px-5 py-4 text-right text-sm font-semibold text-foreground">
                          {formatCurrency(transaction.balance)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyBlock
            title="Belum ada transaksi arus kas"
            description="Endpoint cashflow belum mengembalikan transaksi pada rentang ini."
          />
        )}
      </div>
    );
  };

  const renderPaymentsDetail = (payments: FinancePayments) => {
    const recentTransactions = payments.transactions.slice(0, 6);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            icon={Landmark}
            title="Total Pembayaran"
            value={payments.summary.total}
            footnote="Semua transaksi pembayaran yang tercatat."
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            icon={RefreshCw}
            title="Pending"
            value={payments.summary.pending}
            footnote={formatCurrency(payments.summary.totalPendingAmount)}
            accentClassName="bg-amber-100 text-amber-700"
          />
          <MetricCard
            icon={CheckCircle2}
            title="Settlement"
            value={payments.summary.settlement}
            footnote={formatCurrency(payments.summary.totalSettledAmount)}
            accentClassName="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            icon={TrendingDown}
            title="Failed"
            value={payments.summary.failed}
            footnote="Pembayaran gagal, expire, atau status gagal lain."
            accentClassName="bg-rose-100 text-rose-700"
          />
        </div>

        {recentTransactions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction._id}
                className="rounded-[1.75rem] border border-card-border bg-card-bg p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {transaction.orderId}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {transaction.customer}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getPaymentStatusColor(
                      transaction.paymentStatus,
                    )}`}
                  >
                    {transaction.paymentStatus}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-text-muted">Produk</p>
                    <p className="font-medium text-foreground">
                      {transaction.product}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted">Nominal</p>
                    <p className="font-medium text-foreground">
                      {formatCurrency(transaction.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted">Metode</p>
                    <p className="font-medium text-foreground">
                      {transaction.paymentType || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted">Status Order</p>
                    <p className="font-medium text-foreground">
                      {transaction.orderStatus}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-background px-4 py-3 text-xs text-text-secondary">
                  <p>Order dibuat: {formatDateTime(transaction.date)}</p>
                  {transaction.settlementTime && (
                    <p className="mt-1 text-emerald-700">
                      Settlement: {formatDateTime(transaction.settlementTime)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyBlock
            title="Belum ada transaksi pembayaran"
            description="Endpoint payments belum mengembalikan transaksi pada rentang ini."
          />
        )}
      </div>
    );
  };

  const renderIncomeDetail = (income: FinanceIncome) => {
    const recentSales = income.sales.slice(0, 5);
    const recentOrders = income.orders.slice(0, 5);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <MetricCard
            icon={TrendingUp}
            title="Total Pemasukan"
            value={formatCurrency(income.summary.totalIncome)}
            footnote="Gabungan penjualan langsung dan settled order."
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            icon={ShoppingBag}
            title="Dari Penjualan"
            value={formatCurrency(income.summary.totalFromSales)}
            footnote={`${income.summary.salesCount} transaksi penjualan langsung.`}
            accentClassName="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            icon={Landmark}
            title="Dari Order"
            value={formatCurrency(income.summary.totalFromOrders)}
            footnote={`${income.summary.ordersCount} order customer sudah settled.`}
            accentClassName="bg-amber-100 text-amber-700"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-[1.75rem] border border-card-border bg-card-bg p-5">
            <h3 className="text-lg font-semibold text-foreground">
              Penjualan Langsung Terbaru
            </h3>
            <div className="mt-4 space-y-3">
              {recentSales.length > 0 ? (
                recentSales.map((sale) => (
                  <div
                    key={sale._id}
                    className="rounded-2xl border border-card-border bg-background p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-foreground">
                          {sale.customer}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {sale.product}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-primary">
                        {formatCurrency(sale.totalAmount)}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-text-secondary">
                      <span>{sale.quantity} unit</span>
                      <span>{formatDateTime(sale.date)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyBlock
                  title="Belum ada penjualan langsung"
                  description="Data sales tidak tersedia pada rentang ini."
                />
              )}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-card-border bg-card-bg p-5">
            <h3 className="text-lg font-semibold text-foreground">
              Settled Order Terbaru
            </h3>
            <div className="mt-4 space-y-3">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-card-border bg-background p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-foreground">
                          {order.orderId}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {order.customer}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-primary">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-text-secondary">
                      <span>{order.paymentType}</span>
                      <span>{formatDateTime(order.date)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyBlock
                  title="Belum ada settled order"
                  description="Data order settled tidak tersedia pada rentang ini."
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderExpensesDetail = (expenses: FinanceExpenses) => {
    const recentPurchases = expenses.purchases.slice(0, 6);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <MetricCard
            icon={ArrowDownCircle}
            title="Total Pengeluaran"
            value={formatCurrency(expenses.summary.totalExpenses)}
            footnote="Akumulasi seluruh pengeluaran pembelian material."
            accentClassName="bg-rose-100 text-rose-700"
          />
          <MetricCard
            icon={Package}
            title="Dari Pembelian"
            value={formatCurrency(expenses.summary.totalFromPurchases)}
            footnote="Pengeluaran yang berasal dari catat pembelian."
            accentClassName="bg-slate-200 text-slate-700"
          />
          <MetricCard
            icon={BarChart3}
            title="Jumlah Pembelian"
            value={expenses.summary.purchasesCount}
            footnote="Transaksi pembelian yang tercatat pada rentang detail."
            accentClassName="bg-primary/10 text-primary"
          />
        </div>

        {recentPurchases.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {recentPurchases.map((purchase) => (
              <div
                key={purchase._id}
                className="rounded-[1.75rem] border border-card-border bg-card-bg p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-foreground">
                      {purchase.material}
                    </p>
                    <p className="text-sm text-text-secondary">
                      Supplier: {purchase.supplier}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(purchase.totalAmount)}
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-text-secondary">
                  <div>
                    <p className="text-text-muted">Kuantitas</p>
                    <p className="font-medium text-foreground">
                      {purchase.quantity} {purchase.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-muted">Harga Satuan</p>
                    <p className="font-medium text-foreground">
                      {formatCurrency(purchase.unitPrice)}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-text-secondary">
                  {formatDateTime(purchase.date)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyBlock
            title="Belum ada pembelian"
            description="Endpoint expenses belum mengembalikan data pembelian pada rentang ini."
          />
        )}
      </div>
    );
  };

  const renderDetailContent = () => {
    if (detailLoading) {
      return (
        <LoadingBlock
          label={`Memuat ${activeDetailTab.label.toLowerCase()}...`}
        />
      );
    }

    if (detailError) {
      return (
        <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-5 text-rose-900">
          <p className="text-sm font-semibold">
            Gagal memuat detail {activeDetailTab.label.toLowerCase()}
          </p>
          <p className="mt-2 text-sm text-rose-700">{detailError}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="mt-4 rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
          >
            Coba Lagi
          </button>
        </div>
      );
    }

    if (!detail) {
      return (
        <EmptyBlock
          title="Belum ada detail untuk ditampilkan"
          description="Pilih tab detail lain atau muat ulang data dashboard."
        />
      );
    }

    switch (detail.kind) {
      case "overview":
        return renderOverviewDetail(detail.data);
      case "cashflow":
        return renderCashflowDetail(detail.data);
      case "payments":
        return renderPaymentsDetail(detail.data);
      case "income":
        return renderIncomeDetail(detail.data);
      case "expenses":
        return renderExpensesDetail(detail.data);
      default:
        return null;
    }
  };

  if (isInitialLoading) {
    return <PageLoadingIndicator />;
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 space-y-6 p-4 lg:ml-64 lg:p-8">
        <section className="overflow-hidden rounded-3xl border border-card-border bg-background">
          <div className="flex flex-col gap-8 border-b border-card-border px-6 py-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <BarChart3 className="h-4 w-4" />
                Dashboard Keuangan Cabang
              </div>
              <h1 className="mt-4 text-3xl font-semibold text-foreground lg:text-4xl">
                Ringkasan finance berbasis analytics terbaru
              </h1>
              <p className="mt-3 text-sm leading-6 text-text-secondary lg:text-base">
                Endpoint analytics dipakai untuk ringkasan dan tren, sementara
                endpoint finance dipakai untuk detail operasional per tab.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-text-secondary">
                <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                  Rentang aktif: {activeTimeframe.label}
                </span>
                <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                  Group by: {activeGroupBy.label}
                </span>
                <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                  Detail: {startDate} s.d. {endDate}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowCurrency((currentValue) => !currentValue)}
                className="inline-flex items-center gap-2 rounded-full border border-card-border bg-background px-4 py-3 text-sm font-medium text-foreground transition hover:bg-primary/5"
              >
                {showCurrency ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                {showCurrency ? "Sembunyikan angka" : "Tampilkan angka"}
              </button>
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-foreground transition hover:bg-primary/90"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                />
                Muat Ulang
              </button>
            </div>
          </div>

          <div className="grid gap-6 px-6 py-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] lg:px-8">
            <div>
              <p className="mb-3 text-sm font-medium text-text-secondary">
                Rentang Analytics
              </p>
              <div className="flex flex-wrap gap-3">
                {timeframeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleTimeframeChange(option.value)}
                    className={`rounded-[1.5rem] border px-4 py-3 text-left transition ${
                      option.value === timeframe
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-card-border bg-background text-foreground hover:bg-primary/5"
                    }`}
                  >
                    <p className="text-sm font-semibold">{option.label}</p>
                    <p className="text-xs text-text-secondary">
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-text-secondary">
                Pengelompokan Chart
              </p>
              <div className="flex flex-wrap gap-3">
                {groupByOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleGroupByChange(option.value)}
                    className={`rounded-full border px-4 py-3 text-sm font-medium transition ${
                      option.value === groupBy
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-card-border bg-background text-foreground hover:bg-primary/5"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {(analyticsError || detailError) && (
          <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900">
            <p className="text-sm font-semibold">
              Ada data yang belum tersinkron
            </p>
            {analyticsError && (
              <p className="mt-1 text-sm text-amber-800">
                Analytics: {analyticsError}
              </p>
            )}
            {detailError && (
              <p className="mt-1 text-sm text-amber-800">
                Detail: {detailError}
              </p>
            )}
          </div>
        )}

        {analytics ? (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              icon={ArrowDownCircle}
              title="Biaya Pembelian"
              value={formatCurrency(analytics.summary.purchaseExpense)}
              footnote="Total pengeluaran pembelian material dari analytics."
              accentClassName="bg-rose-100 text-rose-700"
            />
            <MetricCard
              icon={ShoppingBag}
              title="Pemasukan Penjualan"
              value={formatCurrency(analytics.summary.saleIncome)}
              footnote="Pemasukan dari transaksi penjualan langsung cabang."
              accentClassName="bg-primary/10 text-primary"
            />
            <MetricCard
              icon={Landmark}
              title="Settled Order Income"
              value={formatCurrency(analytics.summary.settledOrderIncome)}
              footnote="Order customer yang sudah settlement."
              accentClassName="bg-amber-100 text-amber-700"
            />
            <MetricCard
              icon={TrendingUp}
              title="Gross Revenue"
              value={formatCurrency(analytics.summary.grossRevenue)}
              footnote="Gabungan sale income dan settled order income."
              accentClassName="bg-emerald-100 text-emerald-700"
            />
            <MetricCard
              icon={Wallet}
              title="Net Profit"
              value={formatCurrency(analytics.summary.netProfit)}
              footnote="Pendapatan kotor dikurangi pengeluaran pembelian."
              accentClassName="bg-sky-100 text-sky-700"
            />
            <MetricCard
              icon={
                analytics.summary.netBalance >= 0 ? TrendingUp : TrendingDown
              }
              title="Net Balance"
              value={formatCurrency(analytics.summary.netBalance)}
              footnote="Posisi bersih finance dari endpoint analytics."
              accentClassName={
                analytics.summary.netBalance >= 0
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-rose-100 text-rose-700"
              }
            />
          </section>
        ) : analyticsLoading ? (
          <LoadingBlock label="Memuat ringkasan analytics..." />
        ) : (
          <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-5 text-rose-900">
            <p className="text-sm font-semibold">
              Analytics keuangan belum berhasil dimuat
            </p>
            <p className="mt-2 text-sm text-rose-700">
              {analyticsError || "Data analytics belum tersedia."}
            </p>
            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <SectionShell
          title="Detail Operasional"
          description={activeDetailTab.description}
          action={
            <div className="flex flex-wrap gap-2">
              {detailTabs.map((tab) => (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => handleDetailTypeChange(tab.type)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    tab.type === detailType
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-card-border bg-background text-foreground hover:bg-primary/5"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          }
        >
          {renderDetailContent()}
        </SectionShell>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.55fr)]">
          <SectionShell
            title="Tren Keuangan"
            description={`Chart analytics ${activeTimeframe.label.toLowerCase()} dengan grouping ${activeGroupBy.label.toLowerCase()}.`}
            action={
              <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
                <span className="rounded-full border border-card-border bg-background px-3 py-1.5">
                  Revenue
                </span>
                <span className="rounded-full border border-card-border bg-background px-3 py-1.5">
                  Expense
                </span>
                <span className="rounded-full border border-card-border bg-background px-3 py-1.5">
                  Profit
                </span>
              </div>
            }
          >
            {analytics ? (
              analytics.chart.length > 0 ? (
                <div className="overflow-x-auto pb-2">
                  <div className="flex min-w-max items-end gap-5 px-1">
                    {analytics.chart.map((item) => (
                      <div
                        key={item.periodKey}
                        className="rounded-3xl border border-card-border bg-background p-4"
                      >
                        <div className="flex h-52 items-end justify-center gap-2">
                          <div className="flex flex-col items-center gap-2">
                            <div
                              className="w-4 rounded-t-full bg-primary"
                              style={{
                                height: `${getChartHeight(
                                  item.grossRevenue,
                                  chartMaxValue,
                                )}%`,
                              }}
                            />
                            <span className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
                              Rev
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-2">
                            <div
                              className="w-4 rounded-t-full bg-rose-400"
                              style={{
                                height: `${getChartHeight(
                                  item.purchaseExpense,
                                  chartMaxValue,
                                )}%`,
                              }}
                            />
                            <span className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
                              Exp
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-2">
                            <div
                              className={`w-4 rounded-t-full ${
                                item.netProfit >= 0
                                  ? "bg-emerald-500"
                                  : "bg-amber-400"
                              }`}
                              style={{
                                height: `${getChartHeight(
                                  item.netProfit,
                                  chartMaxValue,
                                )}%`,
                              }}
                            />
                            <span className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
                              Pft
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 space-y-1 text-center">
                          <p className="text-sm font-semibold text-foreground">
                            {item.label}
                          </p>
                          <p className="text-xs text-text-secondary">
                            Revenue {formatCurrency(item.grossRevenue)}
                          </p>
                          <p className="text-xs text-text-muted">
                            Profit {formatCurrency(item.netProfit)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyBlock
                  title="Belum ada data chart"
                  description="Endpoint analytics tidak mengembalikan bucket chart untuk filter aktif."
                />
              )
            ) : (
              <LoadingBlock label="Memuat chart analytics..." />
            )}
          </SectionShell>

          <SectionShell
            title="Status Pembayaran"
            description="Ringkasan jumlah dan nominal per status pembayaran dari analytics."
          >
            {analytics ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                {paymentSummaryItems.map((item) => {
                  const bucket = analytics.paymentSummary[item.key];

                  return (
                    <div
                      key={item.key}
                      className="rounded-3xl border border-card-border bg-background p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${item.accentClassName}`}
                        >
                          {item.label}
                        </span>
                        <span className="text-sm font-semibold text-foreground">
                          {bucket.count} trx
                        </span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-foreground">
                        {formatCurrency(bucket.amount)}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <LoadingBlock label="Memuat ringkasan pembayaran..." />
            )}
          </SectionShell>
        </div>
      </main>
    </div>
  );
}
