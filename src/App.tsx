import { Toaster as HotToaster } from 'react-hot-toast';
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from 'react';
import BackToTop from '@/components/ui/BackToTop';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ThemeButton from '@/components/ui/ThemeButton';

const Index = lazy(() => import("./pages/Index"));
const Services = lazy(() => import("./pages/Services"));
const ServiceCategory = lazy(() => import("./pages/ServiceCategory"));
const ServiceSubcategory = lazy(() => import("./pages/ServiceSubcategory"));
const Book = lazy(() => import("./pages/Book"));
const Auth = lazy(() => import("./pages/Auth"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Membership = lazy(() => import("./pages/Membership"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const Profile = lazy(() => import("./pages/Profile"));
const GiftVouchers = lazy(() => import("./pages/GiftVouchers"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function LoadingFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: '#F2E8DC' }}>
      <span className="font-headline" style={{ fontSize: 28, fontWeight: 600, letterSpacing: '0.08em', color: '#2F211A' }}>
        LUMIÈRE
      </span>
      <span className="font-body uppercase mt-1" style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.35em', color: '#6C5A50' }}>
        ATELIER
      </span>
    </div>
  );
}

const App = () => {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <HotToaster
            position="bottom-center"
            toastOptions={{
              style: {
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                fontFamily: '"Jost", sans-serif',
                fontSize: '14px',
                fontWeight: 300,
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--r-full)',
                boxShadow: 'var(--shadow-card)',
              },
            }}
          />
          <BrowserRouter>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/services" element={<Index />} />
                <Route path="/services/:category" element={<ServiceCategory />} />
                <Route path="/services/:category/:subcategory" element={<ServiceSubcategory />} />
                <Route path="/book" element={<Book />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/membership" element={<Membership />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="/team" element={<About />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/:tab" element={<Profile />} />
                <Route path="/gift-vouchers" element={<GiftVouchers />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <BackToTop />
            <ThemeButton />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;
