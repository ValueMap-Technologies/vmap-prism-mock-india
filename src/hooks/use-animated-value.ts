'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Animates a numeric value from 0 to the target over a duration.
 * Handles formatted strings like "₹2,458.3M", "14.8%", "22" by
 * extracting the number, animating it, and re-applying the format.
 */
export function useAnimatedValue(displayValue: string, duration = 800) {
  const [animated, setAnimated] = useState(displayValue);
  const prevValue = useRef(displayValue);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    // Extract numeric portion and surrounding format
    const match = displayValue.match(/^([^0-9]*?)([\d,]+\.?\d*)(.*?)$/);
    if (!match) {
      setAnimated(displayValue);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr.replace(/,/g, ''));
    if (isNaN(target) || target === 0) {
      setAnimated(displayValue);
      return;
    }

    // Determine decimal places from original format
    const decimalMatch = numStr.match(/\.(\d+)/);
    const decimals = decimalMatch ? decimalMatch[1].length : 0;

    // Check if original had commas (Indian/international notation)
    const hasCommas = numStr.includes(',');

    const startTime = performance.now();
    const startVal = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;

      let formatted = current.toFixed(decimals);
      if (hasCommas) {
        const parts = formatted.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        formatted = parts.join('.');
      }

      setAnimated(`${prefix}${formatted}${suffix}`);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    prevValue.current = displayValue;

    return () => cancelAnimationFrame(frameRef.current);
  }, [displayValue, duration]);

  return animated;
}
