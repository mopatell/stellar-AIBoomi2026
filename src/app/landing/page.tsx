import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { WhatsAppDemo } from "@/components/landing/whatsapp-demo";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { CTA } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Hero />
      <Features />
      <HowItWorks />
      <WhatsAppDemo />
      <DashboardPreview />
      <CTA />
      <Footer />
    </div>
  );
}
