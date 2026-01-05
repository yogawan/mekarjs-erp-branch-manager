// @/app/dashboard-keuangan/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import {
    getFinanceOverview,
    getFinanceCashflow,
    getFinancePayments,
    getFinanceIncome,
    getFinanceExpenses,
} from "@/lib/actions/finance";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    TrendingUp,
    TrendingDown,
    DollarSign,
    Percent,
    ArrowUpCircle,
    ArrowDownCircle,
    CreditCard,
    ShoppingBag,
    Package,
    Clock,
    CheckCircle,
    XCircle,
    Calendar,
    Wallet,
    X,
    Eye,
    EyeOff,
} from "lucide-react";
import PageLoadingIndicator from "@/components/PageLoadingIndicator";

export default function DashboardKeuanganPage() {
    const router = useRouter();
    const [overview, setOverview] = useState<any>(null);
    const [cashflow, setCashflow] = useState<any>(null);
    const [payments, setPayments] = useState<any>(null);
    const [income, setIncome] = useState<any>(null);
    const [expenses, setExpenses] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [accountNumber, setAccountNumber] = useState("");
    const [withdrawalAmount, setWithdrawalAmount] = useState("");
    const [showCurrency, setShowCurrency] = useState(() => {
        // Load from localStorage on initial render
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('isHide');
            return saved === null ? true : saved === 'false';
        }
        return true;
    });

    // Save to localStorage whenever showCurrency changes
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('isHide', (!showCurrency).toString());
        }
    }, [showCurrency]);

    useEffect(() => {
        async function fetchData() {
            try {
                const [overviewRes, cashflowRes, paymentsRes, incomeRes, expensesRes] =
                    await Promise.all([
                        getFinanceOverview(),
                        getFinanceCashflow(),
                        getFinancePayments(),
                        getFinanceIncome(),
                        getFinanceExpenses(),
                    ]);

                setOverview(overviewRes.data);
                setCashflow(cashflowRes.data);
                setPayments(paymentsRes.data);
                setIncome(incomeRes.data);
                setExpenses(expensesRes.data);
            } catch (error) {
                router.push("/");
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [router]);

    const handleWithdrawal = () => {
        // Dummy function - just show alert
        alert(`Penarikan berhasil!\nRekening: ${accountNumber}\nJumlah: ${formatCurrency(Number(withdrawalAmount))}`);
        setShowModal(false);
        setAccountNumber("");
        setWithdrawalAmount("");
    };

    // Format currency
    const formatCurrency = (amount: number) => {
        if (!showCurrency) {
            const digitCount = amount.toString().length;
            return "Rp " + "*".repeat(digitCount);
        }
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString: string) => {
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
        return (
            <PageLoadingIndicator />
        );
    }

    if (!overview || !cashflow || !payments || !income || !expenses) {
        return (
            <div className="flex">
                <Sidebar />
                <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                    <div className="flex items-center justify-center h-96">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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

                {/* Overview Section */}
                <section className="mb-8">
                    <div className="flex items-center justify-between gap-6 mb-12">
                        <div className="flex items-center gap-4">
                            <h2 className="text-8xl font-medium text-foreground">
                                {formatCurrency(overview.netProfit)},00
                            </h2>
                            <button
                                onClick={() => setShowCurrency(!showCurrency)}
                                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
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
                            onClick={() => setShowModal(true)}
                            className="bg-gradient-to-r from-primary to-primary hover:from-green-700 hover:to-green-800 text-white px-6 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3 group whitespace-nowrap"
                        >
                            <Wallet className="w-6 h-6 group-hover:scale-110 transition-transform" />
                            <span className="font-semibold">Tarik ke Rekening</span>
                        </button>
                    </div>

                    {/* Debit Cards */}
                    <div className="flex gap-5 mb-8">
                        {/* Black Card */}
                        <div className="w-128">
                            <div className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 rounded-3xl p-8 text-white shadow-2xl overflow-hidden">
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500 to-transparent rounded-full blur-3xl"></div>
                                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-blue-500 to-transparent rounded-full blur-3xl"></div>
                                </div>

                                {/* Card Content */}
                                <div className="relative z-10">
                                    {/* OCBC Logo & Mastercard */}
                                    <div className="flex justify-between items-start mb-8">
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Logo-ocbc.svg/1280px-Logo-ocbc.svg.png"
                                            alt="OCBC"
                                            className="h-8 w-auto"
                                        />
                                        <img
                                            src="https://logos-world.net/wp-content/uploads/2020/09/Mastercard-Logo.png"
                                            alt="Mastercard"
                                            className="h-8 w-auto opacity-90"
                                        />
                                    </div>

                                    {/* Global Debit Label */}
                                    <div className="mb-4">
                                        <p className="text-xs uppercase tracking-widest text-white-200 font-semibold">Global Debit</p>
                                    </div>

                                    {/* Card Number */}
                                    <div className="mb-6">
                                        <p className="text-2xl font-mono tracking-wider">
                                            {showCurrency ? `1234 1234 1234 ${overview.netProfit.toString().slice(-4)}` : '**** **** **** ****'}
                                        </p>
                                    </div>

                                    {/* Card Details */}
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-gray-400 mb-1">Card Holder</p>
                                            <p className="text-sm font-semibold tracking-wide uppercase">Toekidjo Yogawan</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400 mb-1">Expires</p>
                                            <p className="text-sm font-semibold">12/28</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400 mb-1">CVV</p>
                                            <p className="text-sm font-semibold">{showCurrency ? '123' : '***'}</p>
                                        </div>
                                    </div>

                                    {/* Balance Display */}
                                    <div className="mt-6 pt-6 border-t border-gray-700">
                                        <p className="text-xs text-gray-400 mb-1">Available Balance</p>
                                        <p className="text-xl font-bold">
                                            {formatCurrency(overview.netProfit)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* OCBC Red Card */}
                        <div className="w-128">
                            <div className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-900 rounded-3xl p-8 text-white shadow-2xl overflow-hidden">
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-400 to-transparent rounded-full blur-3xl"></div>
                                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-pink-500 to-transparent rounded-full blur-3xl"></div>
                                </div>

                                {/* Card Content */}
                                <div className="relative z-10">
                                    {/* OCBC Logo & Mastercard */}
                                    <div className="flex justify-between items-start mb-8">
                                        <img
                                            src="https://companieslogo.com/img/orig/O39.SI_BIG.D-29a40d11.png?t=1729873664"
                                            alt="OCBC"
                                            className="h-8 w-auto"
                                        />
                                        <img
                                            src="https://logos-world.net/wp-content/uploads/2020/09/Mastercard-Logo.png"
                                            alt="Mastercard"
                                            className="h-8 w-auto opacity-90"
                                        />
                                    </div>

                                    {/* Global Debit Label */}
                                    <div className="mb-4">
                                        <p className="text-xs uppercase tracking-widest text-red-200 font-semibold">Global Debit</p>
                                    </div>

                                    {/* Card Number */}
                                    <div className="mb-6">
                                        <p className="text-2xl font-mono tracking-wider">
                                            {showCurrency ? `1234 1234 1234 ${overview.totalIncome.toString().slice(-4)}` : '**** **** **** ****'}
                                        </p>
                                    </div>

                                    {/* Card Details */}
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-red-200 mb-1">Card Holder</p>
                                            <p className="text-sm font-semibold tracking-wide uppercase">Gianto Yogawan</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-red-200 mb-1">Expires</p>
                                            <p className="text-sm font-semibold">06/29</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-red-200 mb-1">CVV</p>
                                            <p className="text-sm font-semibold">{showCurrency ? '123' : '***'}</p>
                                        </div>
                                    </div>

                                    {/* Balance Display */}
                                    <div className="mt-6 pt-6 border-t border-red-500/30">
                                        <p className="text-xs text-red-200 mb-1">Available Balance</p>
                                        <p className="text-xl font-bold">
                                            {formatCurrency(overview.totalIncome)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* OCBC Red Card */}
                        <div className="w-128">
                            <div className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-900 rounded-3xl p-8 text-white shadow-2xl overflow-hidden">
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-400 to-transparent rounded-full blur-3xl"></div>
                                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-pink-500 to-transparent rounded-full blur-3xl"></div>
                                </div>

                                {/* Card Content */}
                                <div className="relative z-10">
                                    {/* OCBC Logo & Mastercard */}
                                    <div className="flex justify-between items-start mb-8">
                                        <img
                                            src="https://companieslogo.com/img/orig/O39.SI_BIG.D-29a40d11.png?t=1729873664"
                                            alt="OCBC"
                                            className="h-8 w-auto"
                                        />
                                        <img
                                            src="https://logos-world.net/wp-content/uploads/2020/09/Mastercard-Logo.png"
                                            alt="Mastercard"
                                            className="h-8 w-auto opacity-90"
                                        />
                                    </div>

                                    {/* Global Debit Label */}
                                    <div className="mb-4">
                                        <p className="text-xs uppercase tracking-widest text-red-200 font-semibold">Global Debit</p>
                                    </div>

                                    {/* Card Number */}
                                    <div className="mb-6">
                                        <p className="text-2xl font-mono tracking-wider">
                                            {showCurrency ? `1234 1234 1234 ${overview.totalIncome.toString().slice(-4)}` : '**** **** **** ****'}
                                        </p>
                                    </div>

                                    {/* Card Details */}
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-red-200 mb-1">Card Holder</p>
                                            <p className="text-sm font-semibold tracking-wide uppercase">Yogawan Aditya Pratama</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-red-200 mb-1">Expires</p>
                                            <p className="text-sm font-semibold">06/29</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-red-200 mb-1">CVV</p>
                                            <p className="text-sm font-semibold">{showCurrency ? '123' : '***'}</p>
                                        </div>
                                    </div>

                                    {/* Balance Display */}
                                    <div className="mt-6 pt-6 border-t border-red-500/30">
                                        <p className="text-xs text-red-200 mb-1">Available Balance</p>
                                        <p className="text-xl font-bold">
                                            {formatCurrency(overview.totalIncome)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                    <ArrowUpCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                                </div>
                                <p className="text-text-secondary text-sm">Total Pemasukan</p>
                            </div>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {formatCurrency(overview.totalIncome)}
                            </p>
                        </div>

                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                                    <ArrowDownCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                                </div>
                                <p className="text-text-secondary text-sm">Total Pengeluaran</p>
                            </div>
                            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                {formatCurrency(overview.totalIncome)}
                            </p>
                        </div>

                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                    <Percent className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                </div>
                                <p className="text-text-secondary text-sm">Margin Keuntungan</p>
                            </div>
                            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {overview.profitMargin}%
                            </p>
                        </div>
                    </div>

                    {/* Income & Expense Sources */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Income Sources */}
                        <div className="bg-card-bg p-6 rounded-3xl border border-card-border">
                            <h3 className="text-lg font-bold text-foreground mb-4">
                                Sumber Pemasukan
                            </h3>
                            <div className="space-y-3">
                                {overview.incomeSources.map((source: any, index: number) => (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-text-secondary">
                                                {source.source}
                                            </span>
                                            <span className="text-sm font-semibold text-foreground">
                                                {source.percentage}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-green-500 dark:bg-green-400 h-2 rounded-full"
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
                        <div className="bg-card-bg p-6 rounded-3xl border border-card-border">
                            <h3 className="text-lg font-bold text-foreground mb-4">
                                Sumber Pengeluaran
                            </h3>
                            <div className="space-y-3">
                                {overview.expenseSources.map((source: any, index: number) => (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-text-secondary">
                                                {source.source}
                                            </span>
                                            <span className="text-sm font-semibold text-foreground">
                                                {source.percentage}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-red-500 dark:bg-red-400 h-2 rounded-full"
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
                    <div className="bg-card-bg p-6 rounded-3xl border border-card-border">
                        <h3 className="text-lg font-bold text-foreground mb-4">
                            Analisis Status Pembayaran
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            <div className="text-center">
                                <p className="text-xs text-text-secondary mb-1">Pending</p>
                                <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
                                    {overview.paymentAnalysis.pending.count}
                                </p>
                                <p className="text-xs text-text-muted">
                                    {formatCurrency(overview.paymentAnalysis.pending.amount)}
                                </p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-text-secondary mb-1">Settlement</p>
                                <p className="text-lg font-bold text-green-600 dark:text-green-400">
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
                                <p className="text-lg font-bold text-red-600 dark:text-red-400">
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
                    <div className="bg-card-bg rounded-3xl border border-card-border overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-b border-card-border">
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
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {cashflow.cashflow.map((transaction: any, index: number) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                                                {formatDateTime(transaction.date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${transaction.type.startsWith("PEMASUKAN")
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-red-100 text-red-800"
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
                                                className={`px-6 py-4 whitespace-nowrap text-sm text-right font-semibold ${transaction.type.startsWith("PEMASUKAN")
                                                    ? "text-green-600"
                                                    : "text-red-600"
                                                    }`}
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
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                        <div className="bg-card-bg p-4 rounded-3xl border border-card-border">
                            <p className="text-xs text-text-secondary mb-1">Total</p>
                            <p className="text-xl font-bold text-foreground">
                                {payments.summary.total}
                            </p>
                        </div>
                        <div className="bg-card-bg p-4 rounded-3xl border border-card-border">
                            <p className="text-xs text-text-secondary mb-1">Pending</p>
                            <p className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                                {payments.summary.pending}
                            </p>
                            <p className="text-xs text-text-muted mt-1">
                                {formatCurrency(payments.summary.totalPendingAmount)}
                            </p>
                        </div>
                        <div className="bg-card-bg p-4 rounded-3xl border border-card-border">
                            <p className="text-xs text-text-secondary mb-1">Settlement</p>
                            <p className="text-xl font-bold text-green-600 dark:text-green-400">
                                {payments.summary.settlement}
                            </p>
                            <p className="text-xs text-text-muted mt-1">
                                {formatCurrency(payments.summary.totalSettledAmount)}
                            </p>
                        </div>
                        <div className="bg-card-bg p-4 rounded-3xl border border-card-border">
                            <p className="text-xs text-text-secondary mb-1">Failed</p>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">
                                {payments.summary.failed}
                            </p>
                        </div>
                    </div>

                    {/* Payment Transactions */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {payments.transactions.map((transaction: any) => (
                            <div
                                key={transaction._id}
                                className="bg-card-bg border border-card-border rounded-3xl p-6"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                            <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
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
                                            transaction.paymentStatus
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
                                        <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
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
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <p className="text-text-secondary text-sm mb-1">Total Pemasukan</p>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {formatCurrency(income.summary.totalIncome)}
                            </p>
                        </div>
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <p className="text-text-secondary text-sm mb-1">Dari Penjualan</p>
                            <p className="text-2xl font-bold text-foreground">
                                {formatCurrency(income.summary.totalFromSales)}
                            </p>
                            <p className="text-xs text-text-muted mt-1">
                                {income.summary.salesCount} transaksi
                            </p>
                        </div>
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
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
                            {income.sales.map((sale: any) => (
                                <div
                                    key={sale._id}
                                    className="bg-card-bg border border-card-border rounded-3xl p-6"
                                >
                                    <div className="flex items-start gap-3 mb-4">
                                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                            <ShoppingBag className="w-6 h-6 text-green-600 dark:text-green-400" />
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
                                            <span className="text-sm text-text-secondary">Jumlah</span>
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
                                            <span className="text-lg font-bold text-green-600 dark:text-green-400">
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
                            {income.orders.map((order: any) => (
                                <div
                                    key={order._id}
                                    className="bg-card-bg border border-card-border rounded-3xl p-6"
                                >
                                    <div className="flex items-start gap-3 mb-4">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                            <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-foreground text-sm">
                                                {order.orderId}
                                            </p>
                                            <p className="text-xs text-text-secondary">{order.customer}</p>
                                            <p className="text-xs text-text-muted mt-1">
                                                {formatDateTime(order.date)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-text-secondary">Jumlah</span>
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
                                            <span className="text-lg font-bold text-green-600 dark:text-green-400">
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
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
                            <p className="text-text-secondary text-sm mb-1">Total Pengeluaran</p>
                            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                {formatCurrency(expenses.summary.totalExpenses)}
                            </p>
                        </div>
                        <div className="bg-card-bg p-5 rounded-3xl border border-card-border">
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
                        {expenses.purchases.map((purchase: any) => (
                            <div
                                key={purchase._id}
                                className="bg-card-bg border border-card-border rounded-3xl p-6"
                            >
                                <div className="flex items-start gap-3 mb-4">
                                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                                        <Package className="w-6 h-6 text-red-600 dark:text-red-400" />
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
                                        <span className="text-lg font-bold text-red-600 dark:text-red-400">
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
                        <div className="bg-card-bg rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/20 rounded-xl">
                                            <Wallet className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-xl font-bold">Tarik ke Rekening</h3>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            setAccountNumber("");
                                            setWithdrawalAmount("");
                                        }}
                                        className="p-2 hover:bg-white/20 rounded-full transition"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 space-y-5">
                                {/* Available Balance */}
                                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-emerald-900/30 p-4 rounded-2xl border border-green-200 dark:border-green-800">
                                    <p className="text-sm text-green-700 dark:text-green-400 mb-1">Saldo Tersedia</p>
                                    <p className="text-2xl font-bold text-green-800 dark:text-green-300">
                                        {formatCurrency(overview?.netProfit || 0)}
                                    </p>
                                </div>

                                {/* Account Number Input */}
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-2">
                                        Nomor Rekening Tujuan
                                    </label>
                                    <input
                                        type="text"
                                        value={accountNumber}
                                        onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                                        placeholder="Masukkan nomor rekening"
                                        className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                        maxLength={20}
                                    />
                                    <p className="text-xs text-text-muted mt-1">
                                        Hanya angka, maksimal 20 digit
                                    </p>
                                </div>

                                {/* Amount Input */}
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-2">
                                        Jumlah Penarikan
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-medium">
                                            Rp
                                        </span>
                                        <input
                                            type="text"
                                            value={withdrawalAmount}
                                            onChange={(e) => setWithdrawalAmount(e.target.value.replace(/\D/g, ""))}
                                            placeholder="0"
                                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                                        />
                                    </div>
                                    {withdrawalAmount && (
                                        <p className="text-xs text-text-secondary mt-1">
                                            {formatCurrency(Number(withdrawalAmount))}
                                        </p>
                                    )}
                                </div>

                                {/* Info Box */}
                                <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-4">
                                    <p className="text-xs text-blue-800 dark:text-blue-300">
                                        <strong>Catatan:</strong> Ini adalah fitur dummy untuk demonstrasi.
                                        Tidak ada transaksi yang sebenarnya akan diproses.
                                    </p>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 bg-background flex gap-3">
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setAccountNumber("");
                                        setWithdrawalAmount("");
                                    }}
                                    className="flex-1 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-foreground rounded-2xl hover:bg-gray-300 dark:hover:bg-gray-600 transition font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleWithdrawal}
                                    disabled={!accountNumber || !withdrawalAmount || Number(withdrawalAmount) <= 0}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-2xl hover:from-green-700 hover:to-green-800 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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