import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.jsx';
import { AllEventsPage } from './pages/admin/AllEventsPage.jsx';
import { AnalyticsPage } from './pages/admin/AnalyticsPage.jsx';
import { BannerManagementPage } from './pages/admin/BannerManagementPage.jsx';
import { ContactsPage } from './pages/admin/ContactsPage.jsx';
import { CreateEventPage } from './pages/admin/CreateEventPage.jsx';
import { HistoryPage } from './pages/admin/HistoryPage.jsx';
import { OrganizationsPage } from './pages/admin/OrganizationsPage.jsx';
import { QrManagementPage } from './pages/admin/QrManagementPage.jsx';
import { SettingsPage } from './pages/admin/SettingsPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { FeaturesPage } from './pages/FeaturesPage.jsx';
import { GuestInauguratePage } from './pages/GuestInauguratePage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { HowItWorksPage } from './pages/HowItWorksPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { PresentationPage } from './pages/PresentationPage.jsx';
import { PublicCeremonyRecordPage } from './pages/PublicCeremonyRecordPage.jsx';
import { RegisterOrganizationPage } from './pages/RegisterOrganizationPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterOrganizationPage />} />
                <Route path="/register-organization" element={<RegisterOrganizationPage />} />
                <Route path="/ceremony/:eventCode" element={<PublicCeremonyRecordPage />} />
              </Route>

              {/* Big Screen Smartboard Presentation (No Nav/Footer Distractions) */}
              <Route path="/presentation/:eventCode" element={<PresentationPage />} />

              {/* Guest Smartphone Inauguration Confirmation */}
              <Route path="/inaugurate/:eventCode" element={<GuestInauguratePage />} />

              {/* Protected Admin Dashboard Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="organizations" element={<OrganizationsPage />} />
                <Route path="contacts" element={<ContactsPage />} />
                <Route path="events" element={<AllEventsPage />} />
                <Route path="events/new" element={<CreateEventPage />} />
                <Route path="events/:id/edit" element={<CreateEventPage />} />
                <Route path="banners" element={<BannerManagementPage />} />
                <Route path="qr-codes" element={<QrManagementPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
