import { listBlueprints } from "@/data/blueprints";
import { Navbar } from "@/components/features/Navbar";
import { HeroSection } from "@/components/features/HeroSection";
import { NexoraWorkspace } from "@/components/features/NexoraWorkspace";
import { Footer } from "@/components/features/Footer";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialBlueprints = listBlueprints();

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <NexoraWorkspace initialBlueprints={initialBlueprints} />
      </main>
      <Footer />
    </div>
  );
}
