import { lazy, Suspense } from "react";
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Applayout from "./ui/Applayout";
import PageNotFound from "./components/PageNotFound";
import Auth from "./components/Auth";
import MainPage from "./ui/MainPage";
import { AuthProvider } from "./ui/AuthProvider";
import Protected from "./components/Protected";
import Quizz from "./components/Quizz";
import LearnerDashboard from "./components/LearnerDashboard";
import LearnerProfile from "./components/LearnerProfile";
import Gallery from "./components/Gallery";
import PrivacyPolicy from "./components/PrivacyPolicy";
import { SiteLayout } from "./components/Navbar";

const Garden3DView = lazy(() => import("./components/Garden3DView"));

const Router = import.meta.env.MODE === "github-pages" ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route element={<Applayout />}>
            <Route index element={<Navigate replace to="/main" />} />
            <Route path="auth" element={<Auth />} />
            <Route element={<SiteLayout />}>
              <Route path="main" element={<MainPage />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="privacy" element={<PrivacyPolicy />} />
              <Route path="quiz" element={<Protected><Quizz /></Protected>} />
              <Route path="progress" element={<Protected><LearnerDashboard /></Protected>} />
              <Route path="profile" element={<Protected><LearnerProfile /></Protected>} />
            </Route>
            <Route path="garden/:slug" element={<Suspense fallback={<p className="botany-notice" role="status">Opening the garden…</p>}><Garden3DView /></Suspense>} />
            <Route path="*" element={<PageNotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}
