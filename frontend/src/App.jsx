import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Applayout from "./ui/Applayout";
import PageNotFound from "./components/PageNotFound";
import Auth from "./components/Auth";
import MainPage from "./ui/MainPage";
import { AuthProvider } from "./ui/AuthProvider";
import Protected from "./components/Protected";
import Quizz from "./components/Quizz";
import Garden3DView from "./components/Garden3DView";
import Gallery from "./components/Gallery";
import { SiteLayout } from "./components/Navbar";

const Router = import.meta.env.MODE === "github-pages" ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route element={<Applayout />}>
            <Route index element={<Navigate replace to="/main" />} />
            <Route path="auth" element={<Auth />} />
            <Route element={<Protected><SiteLayout /></Protected>}>
              <Route path="main" element={<MainPage />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="quiz" element={<Quizz />} />
            </Route>
            <Route path="garden/:slug" element={<Protected><Garden3DView /></Protected>} />
            <Route path="*" element={<PageNotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}
