"use client";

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
    <div className="rounded-3xl border border-card-border bg-background p-5">
      <label
        htmlFor="material-branch-filter"
        className="mb-2 block text-sm font-medium text-text-secondary"
      >
        Filter cabang
      </label>
      <select
        id="material-branch-filter"
        value={selectedBranchId}
        onChange={(event) => handleBranchChange(event.target.value)}
        className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary md:w-72"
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
