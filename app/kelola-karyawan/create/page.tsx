import { redirect } from "next/navigation";

export default function CreateKaryawanPage() {
  redirect("/kelola-karyawan?notice=unsupported-operation");
}
