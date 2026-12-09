import type { Metadata } from "next";
import { getAdminSession } from "@/admin/adminAuth";
import AdminDashboard from "@/admin/components/AdminDashboard";
import AdminLogin from "@/admin/components/AdminLogin";

export const metadata: Metadata = {
  title: "Admin Studio | NOIR Menswear",
  description:
    "Manage NOIR catalog inventory, client orders, and studio operations.",
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLogin />;
  }
  return <AdminDashboard adminEmail={session.email} />;
}

