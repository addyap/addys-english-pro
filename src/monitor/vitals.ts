import { onCLS, onLCP, onINP, onTTFB, type Metric } from "web-vitals";
import { trackEvent } from "@/lib/analytics";

/**
 * Core Web Vitals reporting.
 *
 * Reports through `trackEvent`. Loaded by src/main.tsx only when
 * ANALYTICS_ENABLED (src/lib/analytics.ts) is true. FID is not reported: INP
 * replaced it as a Core Web Vital in March 2024 and web-vitals v5 drops it.
 */
function report(metric: Metric) {
  trackEvent("web_vital", {
    category: "engagement",
    label: metric.name,
    value: Math.round(metric.value),
    rating: metric.rating,
  });
}

// Only register in the browser; web-vitals reads `performance` / `PerformanceObserver`
// which do not exist during static site generation.
if (typeof window !== "undefined") {
  onCLS(report);
  onLCP(report);
  onINP(report);
  onTTFB(report);
}
