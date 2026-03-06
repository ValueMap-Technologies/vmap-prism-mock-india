'use client';

import { useState, useCallback, useRef } from 'react';

export function usePrint() {
  const [isPreparing, setIsPreparing] = useState(false);
  const preparingRef = useRef(false);

  const handlePrint = useCallback(async () => {
    if (preparingRef.current) return;
    preparingRef.current = true;
    setIsPreparing(true);

    // 1. Force light theme for board-ready output
    const wasDark = document.documentElement.classList.contains('dark');
    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }

    // 2. Wait for ECharts to re-render in light colors
    //    Use rAF + timeout to ensure paint completes
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        setTimeout(resolve, 500);
      });
    });

    // 3. Convert all canvases to static images for print
    const mainEl = document.querySelector('main');
    if (!mainEl) {
      preparingRef.current = false;
      setIsPreparing(false);
      if (wasDark) document.documentElement.classList.add('dark');
      return;
    }

    const canvases = mainEl.querySelectorAll<HTMLCanvasElement>('canvas');
    const injectedImages: HTMLImageElement[] = [];
    const frozenContainers: Array<{ el: HTMLElement; origWidth: string; origHeight: string }> = [];

    canvases.forEach((canvas) => {
      try {
        // Get actual rendered size
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        // Freeze the ECharts container div dimensions so layout doesn't collapse
        // when the canvas is hidden by @media print
        const container = canvas.closest('[_echarts_instance_]') as HTMLElement
          || canvas.parentElement;
        if (container) {
          frozenContainers.push({
            el: container,
            origWidth: container.style.width,
            origHeight: container.style.height,
          });
          container.style.width = `${rect.width}px`;
          container.style.height = `${rect.height}px`;
        }

        // Create high-res image from canvas
        const dataUrl = canvas.toDataURL('image/png', 1.0);
        const img = document.createElement('img');
        img.src = dataUrl;
        img.className = 'print-chart-img';
        img.style.width = `${rect.width}px`;
        img.style.height = `${rect.height}px`;
        img.style.display = 'none'; // Hidden on screen, shown by @media print CSS

        canvas.parentElement?.insertBefore(img, canvas.nextSibling);
        injectedImages.push(img);
      } catch {
        // Canvas may be tainted — skip silently
      }
    });

    // 4. Add printing class and trigger print
    document.body.classList.add('printing');

    // Single cleanup function with guard
    let cleanedUp = false;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;

      // Remove injected images
      injectedImages.forEach((img) => img.remove());

      // Restore frozen container dimensions
      frozenContainers.forEach(({ el, origWidth, origHeight }) => {
        el.style.width = origWidth;
        el.style.height = origHeight;
      });

      // Remove printing class
      document.body.classList.remove('printing');

      // Restore theme
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }

      preparingRef.current = false;
      setIsPreparing(false);
    };

    // afterprint event for Chrome/Edge/Firefox
    const onAfterPrint = () => {
      window.removeEventListener('afterprint', onAfterPrint);
      clearTimeout(fallbackTimer);
      cleanup();
    };
    window.addEventListener('afterprint', onAfterPrint);

    // Safari/fallback — clean up after 5s if afterprint never fires
    const fallbackTimer = setTimeout(() => {
      window.removeEventListener('afterprint', onAfterPrint);
      cleanup();
    }, 5000);

    window.print();
  }, []);

  return { handlePrint, isPreparing };
}
