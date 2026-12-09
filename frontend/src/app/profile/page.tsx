import type { Metadata } from "next";
import ProfilePageClient from "@/components/ProfilePageClient";

export const metadata: Metadata = {
  title: "Profile | NOIR Menswear",
  description:
    "Manage your NOIR client profile, saved favourite pieces, preferred fit size, and shopping bag.",
};

export default function ProfilePage() {
  return <ProfilePageClient />;
}

