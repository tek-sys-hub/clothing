import Navbar from "@/components/Navbar";
import NoirAboutStack from "@/components/NoirAboutStack";
import FloatingChrome from "@/components/FloatingChrome";

export const metadata = {
  title: "About | NOIR Menswear",
  description:
    "The Noir manifesto: architectural streetwear, small-batch craftsmanship, raw textiles, and the permanent archive.",
};

export default function AboutPage() {
  return (
    <div
      className="min-h-screen bg-[#F4F2EC] text-[#111111] overflow-y-auto antialiased"
    >
      <Navbar />
      <NoirAboutStack />
      <FloatingChrome />
    </div>
  );
}
