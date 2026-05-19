"use client";

import { Building2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface MaterialBranchOption {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
}

interface MaterialBranchFilterProps {
  branches: MaterialBranchOption[];
  selectedBranchId: string;
}

export default function MaterialBranchFilter({
  branches,
  selectedBranchId,
}: MaterialBranchFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleBranchChange = (nextBranchId: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextBranchId) {
      params.set("cabangId", nextBranchId);
    } else {
      params.delete("cabangId");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  return (
    <div className="relative min-w-[210px]">
      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
        <Building2 className="w-5 h-5 text-gray-400" />
      </div>
      <label htmlFor="material-branch-filter" className="sr-only">
        Filter cabang
      </label>
      <select
        id="material-branch-filter"
        value={selectedBranchId}
        onChange={(event) => handleBranchChange(event.target.value)}
        aria-label="Filter cabang"
        className="w-full rounded-2xl border-1 border-card-border bg-background py-3 pl-12 pr-10 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
      >
        <option value="">Semua cabang</option>
        {branches.map((branch) => (
          <option key={branch._id} value={branch._id}>
            {branch.namaCabang} ({branch.kodeCabang})
          </option>
        ))}
      </select>
    </div>
  );
}
