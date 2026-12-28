import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { Studio } from '@/components/Studio';
import { Pricing } from '@/components/Pricing';
import { CTA } from '@/components/CTA';
import { Footer } from '@/components/Footer';

export default function App() {
  const [credits, setCredits] = useState(3);

  const addFreeCredits = () => setCredits((c) => Math.min(99, c + 3));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar credits={credits} onBuyCredits={addFreeCredits} />
      <main>
        <Hero />
        <HowItWorks />
        <Studio credits={credits} onCredits={setCredits} />
        <Pricing onChooseFree={addFreeCredits} />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
