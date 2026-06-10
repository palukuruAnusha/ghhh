import NavBar from '../components/layout/NavBar';
import HeroSection from '../components/sections/HeroSection';
import StatsSection from '../components/sections/StatsSection';
import ShowcaseSection from '../components/sections/ShowcaseSection';
import GovernanceSection from '../components/sections/GovernanceSection';
import CapabilitiesSection from '../components/sections/CapabilitiesSection';
import CTASection from '../components/sections/CTASection';

export default function LandingPage() {
  return (
    <>
      <NavBar />
      <main>
        <HeroSection />
        <StatsSection />
        <ShowcaseSection />
        <GovernanceSection />
        <CapabilitiesSection />
        <CTASection />
      </main>
      
      <footer style={{ padding: '4rem 2.5rem', background: 'var(--ink)', color: 'var(--white)' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 600, fontSize: '1.25rem', letterSpacing: '-.02em' }}>Aegis</div>
          <div style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.4)' }}>
            &copy; 2026 Aegis Compliance Technologies. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
