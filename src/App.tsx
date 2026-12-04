import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import WarehouseFacilities from "./pages/WarehouseFacilities";
import Infrastructure from "./pages/Infrastructure";
import GalleryPage from "./pages/GalleryPage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";
import SiteLayout from "@/components/SiteLayout";
import "@/admin.css";
import { CmsRoutePage } from "@/components/CmsPageView";

const AdminRoutes = lazy(() => import("@/pages/Admin"));

const queryClient = new QueryClient();

export const AppRoutes = () => (
  <Routes>
    <Route path="/admin/*" element={<Suspense fallback={<main className="admin-state">Loading…</main>}><AdminRoutes /></Suspense>} />
    <Route element={<SiteLayout />}>
      <Route path="/" element={<CmsRoutePage slug="home" fallback={Index} />} />
      <Route path="/about" element={<CmsRoutePage slug="about" fallback={About} />} />
      <Route path="/warehouse-facilities" element={<CmsRoutePage slug="warehouse-facilities" fallback={WarehouseFacilities} />} />
      <Route path="/infrastructure" element={<CmsRoutePage slug="infrastructure" fallback={Infrastructure} />} />
      <Route path="/gallery" element={<CmsRoutePage slug="gallery" fallback={GalleryPage} />} />
      <Route path="/contact" element={<CmsRoutePage slug="contact" fallback={ContactPage} />} />
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/dist/index.html" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
