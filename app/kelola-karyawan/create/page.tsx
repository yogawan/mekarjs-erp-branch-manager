import EmployeeFormClient from "@/app/kelola-karyawan/EmployeeFormClient";

interface PageProps {
  searchParams?: Promise<{
    cabangId?: string;
  }>;
}

export default async function CreateKaryawanPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  return (
    <EmployeeFormClient
      mode="create"
      preferredBranchId={resolvedSearchParams?.cabangId}
    />
  );
}
