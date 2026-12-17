'use client';

import React, {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { LOADING_CONFIG } from '@/config/loading-config';

type TransitionPhase = 'idle' | 'pending' | 'visible' | 'fading';

interface PageTransitionContextValue {
  isTransitioning: boolean;
  startTransition: (targetPath?: string) => void;
  endTransition: () => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  isTransitioning: false,
  startTransition: () => {},
  endTransition: () => {},
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Membuka Beranda...',
  '/app': 'Membuka Beranda...',
  '/app/checkin': 'Membuka Cek Hari Ini...',
  '/app/jeda': 'Membuka Tenangkan Diri...',
  '/app/bantuan': 'Membuka Bantuan...',
  '/app/riwayat': 'Membuka Riwayat...',
  '/app/pengaturan': 'Membuka Pengaturan...',
  '/app/rencana': 'Membuka Rencana Pulih...',
  '/app/main': 'Membuka Mode Utama...',
  '/app/pss': 'Membuka Evaluasi PSS...',
  '/masuk': 'Membuka Halaman Masuk...',
  '/daftar': 'Membuka Halaman Daftar...',
  '/onboarding': 'Menyiapkan Onboarding...',
  '/guide-book': 'Membuka Guide Book...',
  '/admin': 'Membuka Panel Admin...',
};

function getTransitionLabel(targetPath?: string): string {
  if (!targetPath) return 'Memuat halaman...';
  return ROUTE_LABELS[targetPath] ?? 'Memuat halaman...';
}

/**
 * Memeriksa apakah elemen <a> yang diklik merupakan navigasi rute internal
 * yang valid, dan mengembalikan pathname tujuan jika valid.
 */
function getInternalTargetPathname(anchor: HTMLAnchorElement): string | null {
  if (anchor.hasAttribute('download') || anchor.hasAttribute('data-no-transition')) {
    return null;
  }

  const target = anchor.getAttribute('target');
  if (target && target !== '_self') {
    return null;
  }

  const rawHref = anchor.getAttribute('href')?.trim();
  if (!rawHref) {
    return null;
  }

  const lowerHref = rawHref.toLowerCase();
  if (
    lowerHref.startsWith('#') ||
    lowerHref.startsWith('mailto:') ||
    lowerHref.startsWith('tel:') ||
    lowerHref.startsWith('javascript:') ||
    lowerHref.startsWith('blob:') ||
    lowerHref.startsWith('data:')
  ) {
    return null;
  }

  try {
    const destination = new URL(anchor.href, window.location.href);
    const current = window.location;

    if (destination.origin !== current.origin) {
      return null;
    }

    if (
      destination.pathname === current.pathname &&
      destination.search === current.search
    ) {
      return null;
    }

    return destination.pathname;
  } catch {
    return null;
  }
}

function RouteChangeWatcher({
  onRouteSettled,
}: {
  onRouteSettled: (routeKey: string) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const routeKey = `${pathname}?${searchParams.toString()}`;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onRouteSettled(routeKey);
  }, [pathname, searchParams, onRouteSettled]);

  return null;
}

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [label, setLabel] = useState<string>('Memuat halaman...');
  const phaseRef = useRef<TransitionPhase>('idle');
  const visibleSinceRef = useRef<number>(0);
  const lastRouteRef = useRef<string>('');

  const showDelayTimerRef = useRef<number | undefined>(undefined);
  const minVisibleTimerRef = useRef<number | undefined>(undefined);
  const fadeOutTimerRef = useRef<number | undefined>(undefined);
  const fallbackTimerRef = useRef<number | undefined>(undefined);

  const updatePhase = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (showDelayTimerRef.current !== undefined) {
      window.clearTimeout(showDelayTimerRef.current);
      showDelayTimerRef.current = undefined;
    }
    if (minVisibleTimerRef.current !== undefined) {
      window.clearTimeout(minVisibleTimerRef.current);
      minVisibleTimerRef.current = undefined;
    }
    if (fadeOutTimerRef.current !== undefined) {
      window.clearTimeout(fadeOutTimerRef.current);
      fadeOutTimerRef.current = undefined;
    }
    if (fallbackTimerRef.current !== undefined) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = undefined;
    }
  }, []);

  const beginFadeOut = useCallback(() => {
    if (phaseRef.current === 'idle' || phaseRef.current === 'fading') return;

    if (fallbackTimerRef.current !== undefined) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = undefined;
    }

    updatePhase('fading');
    fadeOutTimerRef.current = window.setTimeout(() => {
      updatePhase('idle');
    }, LOADING_CONFIG.transition.fadeOutMs);
  }, [updatePhase]);

  const endTransition = useCallback(() => {
    const current = phaseRef.current;
    if (current === 'idle' || current === 'fading') return;

    if (current === 'pending') {
      clearAllTimers();
      updatePhase('idle');
      return;
    }

    const elapsed = performance.now() - visibleSinceRef.current;
    const remaining = Math.max(0, LOADING_CONFIG.transition.minVisibleMs - elapsed);

    if (remaining === 0) {
      beginFadeOut();
    } else {
      if (minVisibleTimerRef.current !== undefined) {
        window.clearTimeout(minVisibleTimerRef.current);
      }
      minVisibleTimerRef.current = window.setTimeout(beginFadeOut, remaining);
    }
  }, [beginFadeOut, clearAllTimers, updatePhase]);

  const startTransition = useCallback(
    (targetPath?: string) => {
      if (phaseRef.current === 'pending' || phaseRef.current === 'visible') {
        return;
      }

      clearAllTimers();
      setLabel(getTransitionLabel(targetPath));

      if (LOADING_CONFIG.transition.showDelayMs <= 0) {
        visibleSinceRef.current = performance.now();
        updatePhase('visible');
      } else {
        updatePhase('pending');
        showDelayTimerRef.current = window.setTimeout(() => {
          visibleSinceRef.current = performance.now();
          updatePhase('visible');
        }, LOADING_CONFIG.transition.showDelayMs);
      }

      fallbackTimerRef.current = window.setTimeout(() => {
        if (phaseRef.current === 'pending') {
          clearAllTimers();
          updatePhase('idle');
        } else {
          beginFadeOut();
        }
      }, LOADING_CONFIG.transition.fallbackTimeoutMs);
    },
    [beginFadeOut, clearAllTimers, updatePhase]
  );

  const handleRouteSettled = useCallback(
    (routeKey: string) => {
      lastRouteRef.current = routeKey;
      endTransition();
    },
    [endTransition]
  );

  useEffect(() => {
    lastRouteRef.current = `${window.location.pathname}?${window.location.search.replace(/^\?/, '')}`;

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const targetPathname = getInternalTargetPathname(anchor);
      if (targetPathname) {
        startTransition(targetPathname);
      }
    };

    const handlePopState = () => {
      const nextRoute = `${window.location.pathname}?${window.location.search.replace(/^\?/, '')}`;
      if (nextRoute !== lastRouteRef.current) {
        startTransition(window.location.pathname);
      }
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
      window.removeEventListener('popstate', handlePopState);
      clearAllTimers();
    };
  }, [clearAllTimers, startTransition]);

  const isOverlayVisible = phase === 'visible';
  const isRendered = phase === 'visible' || phase === 'fading';

  return (
    <PageTransitionContext.Provider
      value={{
        isTransitioning: phase !== 'idle',
        startTransition,
        endTransition,
      }}
    >
      <Suspense fallback={null}>
        <RouteChangeWatcher onRouteSettled={handleRouteSettled} />
      </Suspense>

      {children}

      {/* Global Page Transition Overlay */}
      <div
        role={isOverlayVisible ? 'status' : undefined}
        aria-live={isOverlayVisible ? 'polite' : undefined}
        aria-label={isOverlayVisible ? label : undefined}
        aria-hidden={!isOverlayVisible}
        style={{ transitionDuration: `${LOADING_CONFIG.transition.fadeOutMs}ms` }}
        className={`fixed inset-0 z-[9998] transition-opacity ease-out ${
          isOverlayVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {isRendered && (
          <>
            {/* Bilah progres bercahaya di tepi atas */}
            <div
              className="fixed top-0 right-0 left-0 h-[3px] overflow-hidden bg-[var(--border-soft)]/50"
              aria-hidden="true"
            >
              <div className="animate-sumeleh-progress h-full w-full origin-left bg-gradient-to-r from-[var(--accent-indigo)] via-[var(--lamp-hijau)] to-[var(--accent-indigo)] shadow-[0_0_12px_rgba(63,143,107,0.6)]" />
            </div>

            {/* Lapisan kaca buram lembut + kartu indikator berlapis */}
            <div className="flex h-full w-full items-center justify-center bg-[var(--bg-page)]/60 px-6 backdrop-blur-md">
              <div
                style={{ transitionDuration: `${LOADING_CONFIG.transition.fadeOutMs}ms` }}
                className={`ios-card ios-glass flex min-w-[230px] flex-col gap-3 px-5 py-4 shadow-[0_18px_45px_rgba(30,36,51,0.12)] ring-1 ring-white/45 transition-transform ease-out dark:shadow-[0_18px_45px_rgba(0,0,0,0.5)] dark:ring-white/10 ${
                  isOverlayVisible
                    ? 'translate-y-0 scale-100'
                    : 'translate-y-1.5 scale-95'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="animate-sumeleh-ring absolute h-7 w-7 rounded-full border border-[var(--lamp-hijau)]/45" />
                    <span className="animate-sumeleh-glow relative h-3 w-3 rounded-full bg-[var(--lamp-hijau)] shadow-[0_0_12px_rgba(63,143,107,0.6)] ring-4 ring-[var(--lamp-hijau)]/20" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {label}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      Menyiapkan tampilan berikutnya
                    </p>
                  </div>
                </div>

                {/* Bilah aktivitas halus di dalam kartu */}
                <div
                  className="relative h-1 w-full overflow-hidden rounded-full bg-[var(--border-soft)]/70"
                  aria-hidden="true"
                >
                  <div className="animate-sumeleh-progress h-full w-full origin-left rounded-full bg-gradient-to-r from-[var(--accent-indigo)] to-[var(--lamp-hijau)]" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </PageTransitionContext.Provider>
  );
}
