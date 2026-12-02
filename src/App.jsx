import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { LoadingSkeleton } from "./components/StateFeedback";

const HomePage = lazy(() => import("./pages/HomePage"));
const ServiceListingPage = lazy(() => import("./pages/ServiceListingPage"));
const ServiceDetailPage = lazy(() => import("./pages/ServiceDetailPage"));
const BookServicePage = lazy(() => import("./pages/BookServicePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

export function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main id="main-content" className="main-content">
        <Suspense
          fallback={
            <div className="container">
              <LoadingSkeleton count={3} />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServiceListingPage />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/book" element={<BookServicePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="site-footer">
        <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
          <span>&copy; 2026 Rajdhani MotoCare &mdash; Delhi Two-Wheeler Service Group</span>
          <span>Offline-Ready PWA &bull; WCAG AA Accessible</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
