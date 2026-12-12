import { Suspense, lazy, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell';
import { RequireAuth } from '@/components/auth/require-auth';
import { Toaster } from '@/components/ui/sonner';
import { ApiError } from '@/lib/api';
import { AuthProvider } from '@/providers/auth-provider';
import { LandingPage } from '@/pages/landing-page';

const BookingsPage = lazy(() =>
  import('@/pages/bookings-page').then((module) => ({ default: module.BookingsPage })),
);
const EventDetailPage = lazy(() =>
  import('@/pages/event-detail-page').then((module) => ({ default: module.EventDetailPage })),
);
const EventsPage = lazy(() =>
  import('@/pages/events-page').then((module) => ({ default: module.EventsPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/login-page').then((module) => ({ default: module.LoginPage })),
);
const ManageEventsPage = lazy(() =>
  import('@/pages/manage-events-page').then((module) => ({ default: module.ManageEventsPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/not-found-page').then((module) => ({ default: module.NotFoundPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((module) => ({ default: module.RegisterPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="border border-white/12 bg-[#0f0a17] px-5 py-4 text-center">
        <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-primary uppercase">
          StagePass / Loading
        </p>
        <p className="mt-2 font-display text-2xl leading-none">Setting the stage…</p>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error) => {
              if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
                return false;
              }

              return failureCount < 1;
            },
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/events/:id" element={<EventDetailPage />} />
                  <Route path="/bookings" element={<BookingsPage />} />
                  <Route path="/manage" element={<ManageEventsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
