import { Navbar } from "@/components/layout/Navbar";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HomeSection } from "@/components/sections/HomeSection";
import { WorkSection } from "@/components/sections/WorkSection";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <div className="relative z-1 lg:contents">
          <HomeSection />
          <AboutSection />
          <WorkSection />
        </div>
        <ContactSection />
      </main>
    </>
  );
}
