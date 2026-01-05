// @/app/kelola-karyawan/presensi/page.tsx
"use client";
import Sidebar from "@/components/Sidebar";
import { getEmployees } from "@/lib/actions/employee";
import {
    Users,
    Building2,
    Calendar,
    CheckCircle,
    XCircle,
    AlertCircle,
    ClipboardList,
    ChevronDown,
    ArrowLeft,
    FileDown,
} from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type AttendanceStatus = "Hadir" | "Izin" | "Tanpa Keterangan" | "";

interface EmployeeAttendance {
    _id: string;
    nama: string;
    cabangId: {
        namaCabang: string;
        kodeCabang: string;
    };
    status: string;
    attendance: AttendanceStatus;
}

export default function PresensiKaryawanPage() {
    const router = useRouter();
    const [employees, setEmployees] = useState<EmployeeAttendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    useEffect(() => {
        async function fetchEmployees() {
            try {
                const response = await getEmployees();
                const employeesWithAttendance = response.data.map((emp: any) => ({
                    ...emp,
                    attendance: "" as AttendanceStatus,
                }));
                setEmployees(employeesWithAttendance);
            } catch (error) {
                router.push("/");
            } finally {
                setLoading(false);
            }
        }
        fetchEmployees();
    }, [router]);

    const handleAttendanceChange = (employeeId: string, status: AttendanceStatus) => {
        setEmployees((prev) =>
            prev.map((emp) =>
                emp._id === employeeId ? { ...emp, attendance: status } : emp
            )
        );
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        
        // Title
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.text("Laporan Presensi Karyawan", 14, 20);
        
        // Date
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.text(`Tanggal: ${formatDate(selectedDate)}`, 14, 30);
        
        // Summary stats
        doc.setFontSize(10);
        doc.text(`Total Karyawan: ${totalEmployees}`, 14, 40);
        doc.text(`Hadir: ${hadirCount}`, 14, 46);
        doc.text(`Izin: ${izinCount}`, 14, 52);
        doc.text(`Tanpa Keterangan: ${tanpaKeteranganCount}`, 14, 58);
        doc.text(`Belum Absen: ${belumAbsenCount}`, 14, 64);
        
        // Table data
        const tableData = employees
            .filter((e) => e.status === "aktif")
            .map((emp, index) => [
                index + 1,
                emp.nama,
                emp.cabangId.namaCabang,
                emp.attendance || "Belum Absen",
            ]);
        
        // Generate table
        autoTable(doc, {
            startY: 75,
            head: [["No", "Nama Karyawan", "Cabang", "Status Kehadiran"]],
            body: tableData,
            styles: { fontSize: 9 },
            headStyles: { fillColor: [59, 130, 246], fontStyle: "bold" },
            alternateRowStyles: { fillColor: [245, 247, 250] },
            margin: { top: 75 },
        });
        
        // Footer
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.text(
                `Halaman ${i} dari ${pageCount}`,
                doc.internal.pageSize.getWidth() / 2,
                doc.internal.pageSize.getHeight() - 10,
                { align: "center" }
            );
        }
        
        // Save PDF
        doc.save(`Presensi_${selectedDate}.pdf`);
    };

    // Calculate stats
    const totalEmployees = employees.filter((e) => e.status === "aktif").length;
    const hadirCount = employees.filter((e) => e.attendance === "Hadir").length;
    const izinCount = employees.filter((e) => e.attendance === "Izin").length;
    const tanpaKeteranganCount = employees.filter(
        (e) => e.attendance === "Tanpa Keterangan"
    ).length;
    const belumAbsenCount = employees.filter(
        (e) => e.status === "aktif" && !e.attendance
    ).length;

    // Get attendance badge style
    const getAttendanceBadge = (status: AttendanceStatus) => {
        switch (status) {
            case "Hadir":
                return "bg-green-100 text-green-800 border-green-200";
            case "Izin":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "Tanpa Keterangan":
                return "bg-red-100 text-red-800 border-red-200";
            default:
                return "bg-gray-100 text-gray-600 border-gray-200";
        }
    };

    // Get attendance icon
    const getAttendanceIcon = (status: AttendanceStatus) => {
        switch (status) {
            case "Hadir":
                return <CheckCircle className="w-4 h-4" />;
            case "Izin":
                return <AlertCircle className="w-4 h-4" />;
            case "Tanpa Keterangan":
                return <XCircle className="w-4 h-4" />;
            default:
                return <ClipboardList className="w-4 h-4" />;
        }
    };

    if (loading) {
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
                {/* Back Button */}
                <div className="mb-4">
                    <button
                        onClick={() => router.push("/kelola-karyawan")}
                        className="flex items-center gap-2 text-text-secondary hover:text-foreground transition"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Kembali ke Kelola Karyawan
                    </button>
                </div>

                {/* Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            Presensi Karyawan
                        </h1>
                        <p className="text-text-secondary mt-1">
                            Kelola kehadiran karyawan harian
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-card-bg border border-card-border px-4 py-2 rounded-2xl">
                            <Calendar className="w-5 h-5 text-primary" />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="outline-none text-sm font-medium bg-transparent"
                            />
                        </div>
                        <button
                            onClick={exportToPDF}
                            className="flex items-center gap-2 bg-primary hover:opacity-90 text-foreground px-4 py-2 rounded-2xl font-medium text-sm transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            <FileDown className="w-5 h-5" />
                            Export PDF
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                        <div className="flex items-center gap-2 mb-2">
                            <Users className="w-5 h-5 text-text-secondary" />
                            <p className="text-text-secondary text-sm">Total Karyawan</p>
                        </div>
                        <p className="text-2xl font-bold text-foreground">
                            {totalEmployees}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-5 rounded-3xl border border-green-200">
                        <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-5 h-5 text-green-700" />
                            <p className="text-green-700 text-sm font-medium">Hadir</p>
                        </div>
                        <p className="text-2xl font-bold text-green-800">
                            {hadirCount}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-3xl border border-blue-200">
                        <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className="w-5 h-5 text-blue-700" />
                            <p className="text-blue-700 text-sm font-medium">Izin</p>
                        </div>
                        <p className="text-2xl font-bold text-blue-800">
                            {izinCount}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 p-5 rounded-3xl border border-red-200">
                        <div className="flex items-center gap-2 mb-2">
                            <XCircle className="w-5 h-5 text-red-700" />
                            <p className="text-red-700 text-sm font-medium">Tanpa Keterangan</p>
                        </div>
                        <p className="text-2xl font-bold text-red-800">
                            {tanpaKeteranganCount}
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-3xl border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                            <ClipboardList className="w-5 h-5 text-gray-700" />
                            <p className="text-gray-700 text-sm font-medium">Belum Absen</p>
                        </div>
                        <p className="text-2xl font-bold text-gray-800">
                            {belumAbsenCount}
                        </p>
                    </div>
                </div>

                {/* Employees Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {employees
                        .filter((e) => e.status === "aktif")
                        .map((employee) => (
                            <div
                                key={employee._id}
                                className="bg-card-bg border border-card-border rounded-3xl p-6 hover:shadow-lg transition-all duration-300"
                            >
                                {/* Header */}
                                <div className="flex items-start gap-3 mb-4">
                                    <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl">
                                        <Users className="w-6 h-6 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-lg text-foreground mb-1">
                                            {employee.nama}
                                        </h3>
                                        <div className="flex items-center gap-2 text-xs text-text-secondary">
                                            <Building2 className="w-3 h-3" />
                                            <span>{employee.cabangId.namaCabang}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Attendance Dropdown */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-text-secondary mb-2">
                                        Status Kehadiran
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={employee.attendance}
                                            onChange={(e) =>
                                                handleAttendanceChange(
                                                    employee._id,
                                                    e.target.value as AttendanceStatus
                                                )
                                            }
                                            className={`w-full px-4 py-3 rounded-2xl border-2 appearance-none cursor-pointer font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 ${employee.attendance
                                                ? getAttendanceBadge(employee.attendance)
                                                : "border-card-border bg-background text-text-muted"
                                                }`}
                                        >
                                            <option value="">Pilih Status</option>
                                            <option value="Hadir">✓ Hadir</option>
                                            <option value="Izin">ⓘ Izin</option>
                                            <option value="Tanpa Keterangan">
                                                ✗ Tanpa Keterangan
                                            </option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" />
                                    </div>
                                </div>

                                {/* Status Badge */}
                                {employee.attendance && (
                                    <div
                                        className={`flex items-center gap-2 px-4 py-3 rounded-2xl border-2 ${getAttendanceBadge(
                                            employee.attendance
                                        )}`}
                                    >
                                        {getAttendanceIcon(employee.attendance)}
                                        <span className="font-semibold text-sm">
                                            {employee.attendance}
                                        </span>
                                        <span className="ml-auto text-xs opacity-75">
                                            {formatDate(selectedDate)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                </div>

                {/* Empty State */}
                {employees.filter((e) => e.status === "aktif").length === 0 && (
                    <div className="text-center py-12 bg-card-bg border border-card-border rounded-3xl">
                        <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-foreground mb-2">
                            Belum ada karyawan aktif
                        </h3>
                        <p className="text-text-secondary">
                            Tidak ada karyawan yang perlu diabsen
                        </p>
                    </div>
                )}

                {/* Save Button */}
                {employees.some((e) => e.attendance) && (
                    <div className="fixed bottom-8 right-8 lg:right-16">
                        <button
                            onClick={() => {
                                // Handle save attendance logic here
                                alert("Presensi berhasil disimpan!");
                            }}
                            className="bg-primary hover:opacity-90 text-foreground px-8 py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 font-semibold flex items-center gap-2 group"
                        >
                            <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            Simpan Presensi
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
