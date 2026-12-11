import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  CROSS_DOMAIN_LIST,
  GA_COGNITIVE_LAYER,
  GA_PROJECT_ID,
  GA_PROJECT_NAME,
  GA_ROLLUP_ID,
  UMAMI_SCRIPT_URL,
  UMAMI_WEBSITE_ID,
} from "../config/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function isLocalHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname.endsWith(".local")
  );
}

function isValidGaId(id?: string): id is string {
  return Boolean(
    id &&
      id !== "PENDING" &&
      !id.startsWith("G-XXXXXXXX") &&
      id.startsWith("G-")
  );
}

export default function PostSomaAnalytics() {
  const location = useLocation();
  const initializedRef = useRef(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  const isProduction = import.meta.env.PROD;

  useEffect(() => {
    if (!isProduction || typeof window === "undefined") return;
    if (isLocalHostname(window.location.hostname)) return;

    const hasRollup = isValidGaId(GA_ROLLUP_ID);
    const hasProject =
      isValidGaId(GA_PROJECT_ID) && GA_PROJECT_ID !== GA_ROLLUP_ID;
    const primaryGaId = hasRollup ? GA_ROLLUP_ID : hasProject ? GA_PROJECT_ID : "";

    if (primaryGaId && !document.getElementById("postsoma-ga4-gtag")) {
      const gtagScript = document.createElement("script");
      gtagScript.id = "postsoma-ga4-gtag";
      gtagScript.async = true;
      gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGaId)}`;
      document.head.appendChild(gtagScript);

      window.dataLayer = window.dataLayer || [];
      const gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
      window.gtag = window.gtag || gtag;

      window.gtag("set", "linker", { domains: CROSS_DOMAIN_LIST });
      window.gtag("js", new Date());
      window.gtag("set", {
        project_name: GA_PROJECT_NAME,
        cognitive_layer: GA_COGNITIVE_LAYER,
      });

      if (hasRollup) {
        window.gtag("config", GA_ROLLUP_ID, {
          project_name: GA_PROJECT_NAME,
          cognitive_layer: GA_COGNITIVE_LAYER,
          send_page_view: false,
        });
      }

      if (hasProject) {
        window.gtag("config", GA_PROJECT_ID, {
          project_name: GA_PROJECT_NAME,
          cognitive_layer: GA_COGNITIVE_LAYER,
          send_page_view: false,
        });
      }

      // Wait for GA4 to read the incoming linker before cleaning the address bar.
      const incomingLinker = new URLSearchParams(window.location.search).get("_gl");
      if (incomingLinker !== null) {
        const replaceState = window.history.replaceState.bind(window.history);
        window.gtag("get", primaryGaId, "client_id", (clientId: unknown) => {
          const url = new URL(window.location.href);
          if (!clientId || url.searchParams.get("_gl") !== incomingLinker) return;
          url.searchParams.delete("_gl");
          replaceState(window.history.state, "", url);
        });
      }

      initializedRef.current = true;
    }

    if (
      UMAMI_WEBSITE_ID &&
      UMAMI_SCRIPT_URL &&
      !document.getElementById("postsoma-umami-script")
    ) {
      const umamiScript = document.createElement("script");
      umamiScript.id = "postsoma-umami-script";
      umamiScript.defer = true;
      umamiScript.src = UMAMI_SCRIPT_URL;
      umamiScript.setAttribute("data-website-id", UMAMI_WEBSITE_ID);
      document.head.appendChild(umamiScript);
    }
  }, [isProduction]);

  useEffect(() => {
    if (!isProduction || typeof window === "undefined") return;
    if (isLocalHostname(window.location.hostname)) return;
    if (!initializedRef.current || typeof window.gtag !== "function") return;

    const fullPath = `${location.pathname}${location.search}`;
    if (lastTrackedPathRef.current === fullPath) return;
    lastTrackedPathRef.current = fullPath;

    window.gtag("event", "page_view", {
      page_path: fullPath,
      page_location: window.location.href,
      page_title: document.title,
      project_name: GA_PROJECT_NAME,
      cognitive_layer: GA_COGNITIVE_LAYER,
    });
  }, [isProduction, location.pathname, location.search]);

  return null;
}
