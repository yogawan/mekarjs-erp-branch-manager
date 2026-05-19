import EmployeeFormClient from "@/app/kelola-karyawan/EmployeeFormClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function UpdateKaryawanPage({ params }: PageProps) {
  const { id } = await params;

  return <EmployeeFormClient mode="update" employeeId={id} />;
}
