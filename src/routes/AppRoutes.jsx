import { Routes, Route } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import LandingPage from '../features/landing/pages/LandingPage'
import LegalPage from '../features/landing/pages/LegalPage'
import LoginPage from '../features/auth/pages/LoginPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import ReportsPage from '../features/dashboard/pages/ReportsPage'
import OffersPage from '../features/offers/pages/OffersPage'
import ClientsPage from '../features/clients/pages/ClientsPage'
import ClientDetailPage from '../features/clients/pages/ClientDetailPage'
import PlatformsPage from '../features/platforms/pages/PlatformsPage'
import PlatformDetailPage from '../features/platforms/pages/PlatformDetailPage'
import AccountsPage from '../features/accounts/pages/AccountsPage'
import AccountDetailPage from '../features/accounts/pages/AccountDetailPage'
import ProvidersPage from '../features/providers/pages/ProvidersPage'
import SubscriptionsPage from '../features/subscriptions/pages/SubscriptionsPage'
import SubscriptionDetailPage from '../features/subscriptions/pages/SubscriptionDetailPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/legal" element={<LegalPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/ofertas" element={<OffersPage />} />
          <Route path="/reportes" element={<ReportsPage />} />
          <Route path="/clientes" element={<ClientsPage />} />
          <Route path="/clientes/:id" element={<ClientDetailPage />} />
          <Route path="/plataformas" element={<PlatformsPage />} />
          <Route path="/plataformas/:id" element={<PlatformDetailPage />} />
          <Route path="/proveedores" element={<ProvidersPage />} />
          <Route path="/cuentas" element={<AccountsPage />} />
          <Route path="/cuentas/:id" element={<AccountDetailPage />} />
          <Route path="/suscripciones" element={<SubscriptionsPage />} />
          <Route path="/suscripciones/:id" element={<SubscriptionDetailPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes
