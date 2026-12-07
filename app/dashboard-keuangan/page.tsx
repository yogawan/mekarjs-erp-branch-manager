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
  RefreshCw,
  TrendingDown,
} from "lucide-react";
import Image from "next/image";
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
  FinanceAnalyticsChartItem,
  FinanceAnalyticsData,
  FinanceAnalyticsGroupBy,
  FinanceAnalyticsTimeframe,
  FinanceCashflow,
  FinanceExpenses,
  FinanceIncome,
  FinanceOverview,
  FinancePayments,
  FinanceType,
} from "@/types/finance";

// Validated against app surfaces #eeeeee (light) / #171717 (dark) with
// scripts/validate_palette.js — all-pairs CVD + normal-vision + contrast pass.
const barSeries = [
  { key: "grossRevenue", label: "Revenue", color: "#d97706" },
  { key: "purchaseExpense", label: "Expense", color: "#e11d48" },
  { key: "netProfit", label: "Profit", color: "#0284c7" },
] as const satisfies ReadonlyArray<{
  key: keyof FinanceAnalyticsChartItem;
  label: string;
  color: string;
}>;

const donutSeriesColors = {
  saleIncome: "#059669",
  settledOrderIncome: "#7c3aed",
};

function getNiceAxisMax(value: number) {
  if (value <= 0) {
    return 1;
  }

  const exponent = Math.floor(Math.log10(value));
  const fraction = value / 10 ** exponent;
  const niceFraction =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;

  return niceFraction * 10 ** exponent;
}

function formatCompactCurrency(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}Jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${(abs / 1_000).toFixed(0)}Rb`;
  }

  return `${sign}Rp ${abs}`;
}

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

const detailTabs: Array<{
  type: FinanceType;
  label: string;
}> = [
  { type: "overview", label: "Ringkasan" },
  { type: "cashflow", label: "Arus Kas" },
  { type: "payments", label: "Pembayaran" },
  { type: "income", label: "Pemasukan" },
  { type: "expenses", label: "Pengeluaran" },
];

function SectionShell({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-card-border bg-background p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  icon: Icon,
  iconSrc,
  title,
  value,
  footnote,
  accentClassName,
}: {
  icon?: LucideIcon;
  iconSrc?: string;
  title: string;
  value: ReactNode;
  footnote?: string;
  accentClassName: string;
}) {
  return (
    <div className="rounded-3xl border border-card-border bg-background p-5">
      <div
        className={`flex items-center justify-between gap-3 ${footnote ? "mb-4" : ""}`}
      >
        <div>
          <p className="text-sm text-text-secondary">{title}</p>
          <div className="mt-2 text-2xl font-semibold text-foreground">
            {value}
          </div>
        </div>
        {iconSrc ? (
          <Image
            src={iconSrc}
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 object-contain"
          />
        ) : Icon ? (
          <div className={`rounded-2xl p-3 ${accentClassName}`}>
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      {footnote ? <p className="text-xs text-text-muted">{footnote}</p> : null}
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

function FinanceBarChart({
  data,
  formatCurrency,
}: {
  data: FinanceAnalyticsChartItem[];
  formatCurrency: (amount: number) => string;
}) {
  const [showTable, setShowTable] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const width = Math.max(480, data.length * 72);
  const height = 240;
  const paddingLeft = 56;
  const paddingBottom = 28;
  const paddingTop = 12;
  const plotWidth = width - paddingLeft - 12;
  const plotHeight = height - paddingTop - paddingBottom;

  const maxValue = getNiceAxisMax(
    Math.max(
      1,
      ...data.flatMap((item) =>
        barSeries.map((series) => Math.abs(item[series.key] as number)),
      ),
    ),
  );
  const tickValues = [0, 0.25, 0.5, 0.75, 1].map(
    (fraction) => fraction * maxValue,
  );

  const groupWidth = plotWidth / Math.max(1, data.length);
  const barWidth = 10;
  const barGap = 3;
  const clusterWidth =
    barWidth * barSeries.length + barGap * (barSeries.length - 1);

  const yFor = (value: number) =>
    paddingTop +
    plotHeight -
    (Math.min(value, maxValue) / maxValue) * plotHeight;

  const activeItem = data[activeIndex ?? data.length - 1];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          {barSeries.map((series) => (
            <span
              key={series.key}
              className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: series.color }}
              />
              {series.label}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowTable((value) => !value)}
          className="text-xs font-medium text-text-secondary underline-offset-2 hover:text-primary hover:underline"
        >
          {showTable ? "Lihat sebagai chart" : "Lihat sebagai tabel"}
        </button>
      </div>

      {showTable ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-card-border text-sm">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Periode
                </th>
                {barSeries.map((series) => (
                  <th
                    key={series.key}
                    className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-text-muted"
                  >
                    {series.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {data.map((item) => (
                <tr key={item.periodKey}>
                  <td className="px-3 py-2 text-foreground">{item.label}</td>
                  {barSeries.map((series) => (
                    <td
                      key={series.key}
                      className="px-3 py-2 text-right text-foreground"
                    >
                      {formatCurrency(item[series.key] as number)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <svg
              width={width}
              height={height}
              role="img"
              aria-label="Grafik tren revenue, expense, dan profit per periode"
            >
              {tickValues.map((tick) => {
                const y = yFor(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={paddingLeft}
                      x2={width - 8}
                      y1={y}
                      y2={y}
                      stroke="var(--card-border)"
                      strokeWidth={1}
                    />
                    <text
                      x={paddingLeft - 8}
                      y={y + 3}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--text-muted)"
                    >
                      {formatCompactCurrency(tick)}
                    </text>
                  </g>
                );
              })}

              {data.map((item, index) => {
                const groupX =
                  paddingLeft +
                  index * groupWidth +
                  (groupWidth - clusterWidth) / 2;
                const isActive = activeIndex === null || activeIndex === index;

                return (
                  // biome-ignore lint/a11y/useSemanticElements: SVG mark, <button> isn't a valid child of <svg>
                  <g
                    key={item.periodKey}
                    role="button"
                    aria-label={`${item.label}: ${barSeries
                      .map(
                        (series) =>
                          `${series.label} ${formatCurrency(item[series.key] as number)}`,
                      )
                      .join(", ")}`}
                    tabIndex={0}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onFocus={() => setActiveIndex(index)}
                    onBlur={() => setActiveIndex(null)}
                    style={{ outline: "none", cursor: "pointer" }}
                    opacity={isActive ? 1 : 0.35}
                  >
                    <rect
                      x={groupX - 10}
                      y={paddingTop}
                      width={clusterWidth + 20}
                      height={plotHeight}
                      fill="transparent"
                    />
                    {barSeries.map((series, seriesIndex) => {
                      const raw = item[series.key] as number;
                      const barHeight = Math.max(
                        2,
                        (Math.abs(raw) / maxValue) * plotHeight,
                      );
                      const x = groupX + seriesIndex * (barWidth + barGap);
                      const y = paddingTop + plotHeight - barHeight;

                      return (
                        <rect
                          key={series.key}
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx={4}
                          fill={series.color}
                        />
                      );
                    })}
                    <text
                      x={groupX + clusterWidth / 2}
                      y={height - 8}
                      textAnchor="middle"
                      fontSize={10}
                      fill="var(--text-muted)"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeItem && (
            <div className="mt-3 rounded-2xl border border-card-border bg-background p-4">
              <p className="mb-2 text-sm font-semibold text-foreground">
                {activeItem.label}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {barSeries.map((series) => (
                  <div key={series.key}>
                    <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: series.color }}
                      />
                      {series.label}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatCurrency(activeItem[series.key] as number)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FinanceDonutChart({
  segments,
  formatCurrency,
}: {
  segments: Array<{ key: string; label: string; value: number; color: string }>;
  formatCurrency: (amount: number) => string;
}) {
  const [showTable, setShowTable] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const total = segments.reduce(
    (sum, segment) => sum + Math.max(0, segment.value),
    0,
  );
  const size = 180;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = 3;

  let cumulative = 0;
  const arcs = segments.map((segment) => {
    const fraction = total > 0 ? Math.max(0, segment.value) / total : 0;
    const rawLength = fraction * circumference;
    const visibleLength = Math.max(0, rawLength - gap);
    const dashOffset = -cumulative;
    cumulative += rawLength;

    return { ...segment, fraction, visibleLength, dashOffset };
  });

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setShowTable((value) => !value)}
          className="text-xs font-medium text-text-secondary underline-offset-2 hover:text-primary hover:underline"
        >
          {showTable ? "Lihat sebagai chart" : "Lihat sebagai tabel"}
        </button>
      </div>

      {showTable ? (
        <table className="min-w-full divide-y divide-card-border text-sm">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                Sumber
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                Nominal
              </th>
              <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                Persentase
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {arcs.map((arc) => (
              <tr key={arc.key}>
                <td className="px-3 py-2 text-foreground">{arc.label}</td>
                <td className="px-3 py-2 text-right text-foreground">
                  {formatCurrency(arc.value)}
                </td>
                <td className="px-3 py-2 text-right text-foreground">
                  {(arc.fraction * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col items-center gap-6">
          <div
            className="relative shrink-0"
            style={{ width: size, height: size }}
          >
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              role="img"
              aria-label="Komposisi pemasukan"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--card-border)"
                strokeWidth={strokeWidth}
              />
              {arcs.map((arc, index) => (
                // biome-ignore lint/a11y/useSemanticElements: SVG mark, <button> isn't a valid child of <svg>
                <circle
                  key={arc.key}
                  role="button"
                  aria-label={`${arc.label}: ${formatCurrency(arc.value)} (${(arc.fraction * 100).toFixed(1)}%)`}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${arc.visibleLength} ${circumference - arc.visibleLength}`}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="butt"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  opacity={
                    activeIndex === null || activeIndex === index ? 1 : 0.4
                  }
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  style={{
                    outline: "none",
                    cursor: "pointer",
                    transition: "opacity 0.15s",
                  }}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-[10px] uppercase tracking-wide text-text-muted">
                Total
              </p>
              <p className="px-2 text-center text-sm font-semibold text-foreground">
                {formatCompactCurrency(total)}
              </p>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-3">
            {arcs.map((arc) => (
              <div
                key={arc.key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-2 text-text-secondary">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: arc.color }}
                  />
                  {arc.label}
                </span>
                <span className="text-right">
                  <span className="block font-semibold text-foreground">
                    {formatCurrency(arc.value)}
                  </span>
                  <span className="block text-xs text-text-muted">
                    {(arc.fraction * 100).toFixed(1)}%
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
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

  const handleDetailTypeChange = (nextType: FinanceType) => {
    setDetailQuery((currentValue) => ({
      ...currentValue,
      type: nextType,
    }));
  };

  const activeDetailTab =
    detailTabs.find((tab) => tab.type === detailType) ?? detailTabs[0];
  const isInitialLoading =
    !analytics && !detail && (analyticsLoading || detailLoading);
  const isRefreshing = analyticsLoading || detailLoading;

  const renderOverviewDetail = (overview: FinanceOverview) => {
    const recentMonthlyData = overview.monthlyData.slice(-6).reverse();

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            iconSrc="/Total Pemasukan.png"
            title="Total Pemasukan"
            value={formatCurrency(overview.totalIncome)}
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            iconSrc="/Total Pengeluaran.png"
            title="Total Pengeluaran"
            value={formatCurrency(overview.totalExpenses)}
            accentClassName="bg-rose-100 text-rose-700"
          />
          <MetricCard
            iconSrc="/Laba Bersih.png"
            title="Laba Bersih"
            value={formatCurrency(overview.netProfit)}
            accentClassName="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            iconSrc="/Margin Keuntungan.png"
            title="Margin Keuntungan"
            value={`${overview.profitMargin.toFixed(1)}%`}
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
            iconSrc="/Net Balance.png"
            title="Saldo Akhir"
            value={formatCurrency(cashflow.finalBalance)}
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            icon={BarChart3}
            title="Jumlah Transaksi"
            value={cashflow.cashflow.length}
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
            iconSrc="/Total Pemasukan.png"
            title="Total Pemasukan"
            value={formatCurrency(income.summary.totalIncome)}
            accentClassName="bg-primary/10 text-primary"
          />
          <MetricCard
            iconSrc="/Pemasukan Penjualan.png"
            title="Dari Penjualan"
            value={formatCurrency(income.summary.totalFromSales)}
            footnote={`${income.summary.salesCount} transaksi`}
            accentClassName="bg-emerald-100 text-emerald-700"
          />
          <MetricCard
            iconSrc="/Settled Order Income.png"
            title="Dari Order"
            value={formatCurrency(income.summary.totalFromOrders)}
            footnote={`${income.summary.ordersCount} order settled`}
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
            iconSrc="/Total Pengeluaran.png"
            title="Total Pengeluaran"
            value={formatCurrency(expenses.summary.totalExpenses)}
            accentClassName="bg-rose-100 text-rose-700"
          />
          <MetricCard
            iconSrc="/Biaya Pembelian.png"
            title="Dari Pembelian"
            value={formatCurrency(expenses.summary.totalFromPurchases)}
            accentClassName="bg-slate-200 text-slate-700"
          />
          <MetricCard
            iconSrc="/Total Pembelian.png"
            title="Jumlah Pembelian"
            value={expenses.summary.purchasesCount}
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
          <div className="flex flex-col gap-8 px-6 py-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <BarChart3 className="h-4 w-4" />
                Dashboard Keuangan Cabang
              </div>
              <h1 className="mt-4 text-3xl font-semibold text-foreground lg:text-4xl">
                Ringkasan Keuangan Cabang
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setShowCurrency((currentValue) => !currentValue)
                  }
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

            <div>
              <p className="mb-3 text-sm font-medium text-text-secondary">
                Rentang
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
              iconSrc="/Biaya Pembelian.png"
              title="Biaya Pembelian"
              value={formatCurrency(analytics.summary.purchaseExpense)}
              accentClassName="bg-rose-100 text-rose-700"
            />
            <MetricCard
              iconSrc="/Pemasukan Penjualan.png"
              title="Pemasukan dari Dashboard Kepala Cabang"
              value={formatCurrency(analytics.summary.saleIncome)}
              accentClassName="bg-primary/10 text-primary"
            />
            <MetricCard
              iconSrc="/Settled Order Income.png"
              title="Pemasukan dari Aplikasi Mobile"
              value={formatCurrency(analytics.summary.settledOrderIncome)}
              accentClassName="bg-amber-100 text-amber-700"
            />
            <MetricCard
              iconSrc="/Gross Revenue.png"
              title="Gross Revenue"
              value={formatCurrency(analytics.summary.grossRevenue)}
              accentClassName="bg-emerald-100 text-emerald-700"
            />
            <MetricCard
              iconSrc="/Net Profit.png"
              title="Net Profit"
              value={formatCurrency(analytics.summary.netProfit)}
              accentClassName="bg-sky-100 text-sky-700"
            />
            <MetricCard
              iconSrc="/Net Balance.png"
              title="Net Balance"
              value={formatCurrency(analytics.summary.netBalance)}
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
          <SectionShell title="Tren Keuangan">
            {analytics ? (
              analytics.chart.length > 0 ? (
                <FinanceBarChart
                  data={analytics.chart}
                  formatCurrency={formatCurrency}
                />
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

          <SectionShell title="Komposisi Pemasukan">
            {analytics ? (
              <FinanceDonutChart
                segments={[
                  {
                    key: "saleIncome",
                    label: "Branch Manager",
                    value: analytics.summary.saleIncome,
                    color: donutSeriesColors.saleIncome,
                  },
                  {
                    key: "settledOrderIncome",
                    label: "Aplikasi Mobile",
                    value: analytics.summary.settledOrderIncome,
                    color: donutSeriesColors.settledOrderIncome,
                  },
                ]}
                formatCurrency={formatCurrency}
              />
            ) : (
              <LoadingBlock label="Memuat komposisi pemasukan..." />
            )}
          </SectionShell>
        </div>
      </main>
    </div>
  );
}
