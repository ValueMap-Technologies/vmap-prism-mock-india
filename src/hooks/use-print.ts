'use client';

import { useState, useCallback } from 'react';

export function usePrint() {
  const [isPreparing, setIsPreparing] = useState(false);

  const handlePrint = useCallback(async () => {
    if (isPreparing) return;
    setIsPreparing(true);

    // 1. Force light theme for board-ready output
    const wasDark = document.documentElement.classList.contains('dark');
    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }

    // 2. Wait for ECharts to re-render in light colors
    await new Promise((r) => setTimeout(r, 200));

    // 3. Convert all canvases to images (ECharts renders to canvas)
    const canvases = document.querySelectorAll<HTMLCanvasElement>('main canvas');
    const injectedImages: HTMLImageElement[] = [];

    canvases.forEach((canvas) => {
      try {
        const dataUrl = canvas.toDataURL('image/png', 1.0);
        const img = document.createElement('img');
        img.src = dataUrl;
        img.className = 'print-chart-img';
        img.style.width = canvas.style.width || `${canvas.width}px`;
        img.style.height = canvas.style.height || `${canvas.height}px`;
        canvas.parentElement?.insertBefore(img, canvas.nextSibling);
        injectedImages.push(img);
      } catch {
        // Canvas may be tainted (cross-origin) — skip silently
      }
    });

    // 4. Add printing class and trigger print
    document.body.classList.add('printing');

    const cleanup = () => {
      // Remove injected images
      injectedImages.forEach((img) => img.remove());
      // Remove printing class
      document.body.classList.remove('printing');
      // Restore theme
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      setIsPreparing(false);
    };

    // Listen for afterprint (Chrome/Edge/Firefox) with setTimeout fallback (Safari)
    const onAfterPrint = () => {
      window.removeEventListener('afterprint', onAfterPrint);
      cleanup();
    };
    window.addEventListener('afterprint', onAfterPrint);

    // Safari fallback — if afterprint doesn't fire within 3s, clean up anyway
    const fallbackTimer = setTimeout(() => {
      window.removeEventListener('afterprint', onAfterPrint);
      cleanup();
    }, 3000);

    // Override cleanup to also clear the timer
    const originalCleanup = cleanup;
    const cleanupOnce = () => {
      clearTimeout(fallbackTimer);
      originalCleanup();
    };

    // Re-wire the afterprint handler
    window.removeEventListener('afterprint', onAfterPrint);
    const onAfterPrintFinal = () => {
      window.removeEventListener('afterprint', onAfterPrintFinal);
      cleanupOnce();
    };
    window.addEventListener('afterprint', onAfterPrintFinal);

    window.print();
  }, [isPreparing]);

  return { handlePrint, isPreparing };
}
