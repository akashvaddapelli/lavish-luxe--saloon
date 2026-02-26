import { useState, useCallback } from 'react';
import { Toaster as HotToaster } from 'react-hot-toast';
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from 'react';
import BackToTop from '@/components/ui/BackToTop';
import CustomCursor from '@/components/ui/CustomCursor';
import SplashScreen from '@/components/ui/SplashScreen';

const Index = lazy(() => import("./pages/Index"));
const Services = lazy(() => import("./pages/Services"));
const Book = lazy(() => import("./pages/Book"));
const Auth = lazy(() => import("./pages/Auth"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Membership = lazy(() => import("./pages/Membership"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const Profile = lazy(() => import("./pages/Profile"));
const GiftVouchers = lazy(() => import("./pages/GiftVouchers"));
const Spa = lazy(() => import("./pages/Spa"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <span className="font-logo text-[20px] font-semibold tracking-[4px] animate-pulse" style={{ color: 'var(--gold)' }}>
        ✦ LUXE
      </span>
    </div>
  );
}

const App = () => {
  const [splashDone, setSplashDone] = useState(() => {
    const seen = sessionStorage.getItem('luxe_splash_seen');
    return !!seen;
  });

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
    sessionStorage.setItem('luxe_splash_seen', '1');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <HotToaster
          position="bottom-center"
          toastOptions={{
            style: {
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontFamily: '"DM Sans", sans-serif',
              fontSize: '14px',
              border: '1px solid var(--gold-border)',
            },
          }}
        />
        {!splashDone && <SplashScreen onComplete={handleSplashComplete} />}
        <BrowserRouter>
          <CustomCursor />
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/services" element={<Services />} />
              <Route path="/book" element={<Book />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/membership" element={<Membership />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/team" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:tab" element={<Profile />} />
              <Route path="/gift-vouchers" element={<GiftVouchers />} />
              <Route path="/spa" element={<Spa />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <BackToTop />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
