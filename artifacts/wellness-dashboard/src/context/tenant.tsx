import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useGetMyTenant } from "@workspace/api-client-react";

export interface TenantBranding {
  id: number;
  tenantId: number;
  dashboardName: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
  customCss: string | null;
  updatedAt: string;
}

export interface TenantInfo {
  id: number;
  slug: string;
  name: string;
  customDomain: string | null;
  isActive: boolean;
}

export interface TenantContextValue {
  tenant: TenantInfo | null;
  branding: TenantBranding | null;
  role: string | null;
  isLoading: boolean;
  isAdmin: boolean;
  dashboardName: string;
}

const DEFAULT: TenantContextValue = {
  tenant: null,
  branding: null,
  role: null,
  isLoading: true,
  isAdmin: false,
  dashboardName: "VitalFlow",
};

const TenantContext = createContext<TenantContextValue>(DEFAULT);

const DEFAULTS = {
  primaryColor:    "#6366f1",
  secondaryColor:  "#8b5cf6",
  accentColor:     "#06b6d4",
  backgroundColor: "#0f172a",
  textColor:       "#f8fafc",
  fontFamily:      "Inter",
  borderRadius:    "0.75rem",
};

function applyBranding(b: TenantBranding | null) {
  const root = document.documentElement;
  const brand = b ?? DEFAULTS;

  root.style.setProperty("--brand-primary",    brand.primaryColor);
  root.style.setProperty("--brand-secondary",  brand.secondaryColor);
  root.style.setProperty("--brand-accent",     brand.accentColor);
  root.style.setProperty("--brand-bg",         brand.backgroundColor);
  root.style.setProperty("--brand-text",       brand.textColor);
  root.style.setProperty("--brand-font",       brand.fontFamily);
  root.style.setProperty("--brand-radius",     brand.borderRadius);

  // Inject custom CSS if provided
  let styleTag = document.getElementById("tenant-custom-css") as HTMLStyleElement | null;
  if (b?.customCss) {
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "tenant-custom-css";
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = b.customCss;
  } else if (styleTag) {
    styleTag.textContent = "";
  }

  // Update favicon if provided
  if (b?.faviconUrl) {
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = b.faviconUrl;
  }

  // Update page title
  if (b?.dashboardName) {
    document.title = b.dashboardName;
  }
}

export function TenantProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useGetMyTenant();

  const tenant   = (data as any)?.tenant   ?? null;
  const branding = (data as any)?.branding ?? null;
  const role     = (data as any)?.role     ?? null;

  useEffect(() => {
    applyBranding(branding);
  }, [branding]);

  const value: TenantContextValue = {
    tenant,
    branding,
    role,
    isLoading,
    isAdmin:       role === "admin",
    dashboardName: branding?.dashboardName ?? "VitalFlow",
  };

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  return useContext(TenantContext);
}
