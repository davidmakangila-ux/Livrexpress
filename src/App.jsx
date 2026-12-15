import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import Philosophy from './components/Philosophy'
import Protocol from './components/Protocol'
import QuoteSection from './components/QuoteSection'
import Pricing from './components/Pricing'
import Footer from './components/Footer'
import QuoteModal from './components/QuoteModal'
import { QuoteProvider } from './quote/QuoteContext'

function NoiseOverlay() {
  return (
    <svg className="noise-overlay h-full w-full" aria-hidden="true">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise)" />
    </svg>
  )
}

export default function App() {
  return (
    <QuoteProvider>
      <NoiseOverlay />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Philosophy />
        <Protocol />
        <QuoteSection />
        <Pricing />
      </main>
      <Footer />
      <QuoteModal />
    </QuoteProvider>
  )
}
