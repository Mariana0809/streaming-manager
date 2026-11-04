import { useCatalog } from '../hooks/useCatalog'
import { usePublicOffers } from '../hooks/usePublicOffers'
import OffersSection from '../components/OffersSection'
import { getCatalogStats } from '../utils/catalogStats'
import LandingHeader from '../components/LandingHeader'
import LandingHero from '../components/LandingHero'
import CatalogSection from '../components/CatalogSection'
import HowItWorksSection from '../components/HowItWorksSection'
import PaymentMethodsSection from '../components/PaymentMethodsSection'
import SupportSection from '../components/SupportSection'
import FaqSection from '../components/FaqSection'
import CtaBand from '../components/CtaBand'
import LandingFooter from '../components/LandingFooter'

// Número de WhatsApp del negocio, para el botón "Solicitar". Es público (se ve en
// cada enlace), por eso puede ir en una variable VITE_. Sin él no hay botón.
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER

// Página pública: la ve cualquiera, sin iniciar sesión. Solo lee el catálogo.
function LandingPage() {
  const { catalog, isLoading, error, refetch } = useCatalog()
  const offers = usePublicOffers()
  const stats = isLoading || error ? null : getCatalogStats(catalog)

  return (
    <div className="min-h-screen scroll-smooth bg-linear-to-b from-violet-100/70 via-gray-100 to-gray-100 dark:from-violet-950/50 dark:via-gray-950 dark:to-gray-950">
      <LandingHeader />
      <main>
        <LandingHero stats={stats} catalog={isLoading || error ? [] : catalog} />
        <CatalogSection catalog={catalog} isLoading={isLoading} error={error} onRetry={refetch} whatsappNumber={WHATSAPP_NUMBER} />
        <OffersSection offers={offers} whatsappNumber={WHATSAPP_NUMBER} />
        <HowItWorksSection />
        <PaymentMethodsSection />
        <SupportSection whatsappNumber={WHATSAPP_NUMBER} />
        <FaqSection />
        <CtaBand whatsappNumber={WHATSAPP_NUMBER} />
      </main>
      <LandingFooter />
    </div>
  )
}

export default LandingPage
