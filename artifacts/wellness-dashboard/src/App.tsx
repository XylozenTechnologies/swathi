import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/context/theme";
import { SubscriptionProvider } from "@/context/subscription";
import { TenantProvider } from "@/context/tenant";
import { AnimatePresence, motion } from "framer-motion";

import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Checkin from "@/pages/checkin";
import Analytics from "@/pages/analytics";
import Recommendations from "@/pages/recommendations";
import Settings from "@/pages/settings";
import Food from "@/pages/food";
import Symptoms from "@/pages/symptoms";
import Correlations from "@/pages/correlations";
import Timeline from "@/pages/timeline";
import Reports from "@/pages/reports";
import Sleep from "@/pages/sleep";
import Habits from "@/pages/habits";
import Predictions from "@/pages/predictions";
import Coach from "@/pages/coach";
import Pricing from "@/pages/pricing";
import Admin from "@/pages/admin";
import SuperAdmin from "@/pages/superadmin";
import Business from "@/pages/business";
import Notifications from "@/pages/notifications";
import NotFound from "@/pages/not-found";
import { AuthenticatedLayout } from "@/components/layout";
import { previewMode } from "@/lib/auth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60_000,    // 2 min — most data changes slowly
      gcTime:    10 * 60_000,   // 10 min — keep in memory longer
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!previewMode && !clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(152 69% 45%)",
    colorForeground: "hsl(210 40% 98%)",
    colorMutedForeground: "hsl(215 20.2% 65.1%)",
    colorDanger: "hsl(0 62.8% 30.6%)",
    colorBackground: "hsl(222 47% 10%)",
    colorInput: "hsl(217.2 32.6% 17.5%)",
    colorInputForeground: "hsl(210 40% 98%)",
    colorNeutral: "hsl(217.2 32.6% 17.5%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#0e1420] border border-[#1e293b] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-foreground font-bold",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButtonText: "text-foreground font-medium",
    formFieldLabel: "text-foreground",
    footerActionLink: "text-primary hover:text-primary/80 transition-colors",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
    identityPreviewEditButton: "text-primary hover:text-primary/80",
    formFieldSuccessText: "text-emerald-500",
    alertText: "text-destructive",
    logoBox: "mb-6",
    logoImage: "h-12 w-auto",
    socialButtonsBlockButton: "bg-secondary/50 border border-border hover:bg-secondary/80 text-foreground transition-colors",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all",
    formFieldInput: "bg-input/50 border-border text-foreground focus:ring-primary focus:border-primary",
    footerAction: "mt-6",
    dividerLine: "bg-border",
    alert: "bg-destructive/10 border border-destructive/20 rounded-lg p-3",
    otpCodeFieldInput: "bg-input/50 border-border text-foreground focus:ring-primary focus:border-primary",
    formFieldRow: "mb-4",
    main: "p-8",
  },
};

function SignInPage() {
  if (previewMode) return <Redirect to="/dashboard" />;
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-emerald-900/20 via-background to-teal-900/20" />
      <div className="relative z-10">
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} forceRedirectUrl={`${basePath}/dashboard`} />
      </div>
    </div>
  );
}

function SignUpPage() {
  if (previewMode) return <Redirect to="/dashboard" />;
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-emerald-900/20 via-background to-teal-900/20" />
      <div className="relative z-10">
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} forceRedirectUrl={`${basePath}/dashboard`} />
      </div>
    </div>
  );
}

function HomeRedirect() {
  if (previewMode) return <Redirect to="/dashboard" />;
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
  exit:    { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const [location] = useLocation();
  if (previewMode) {
    return (
      <AuthenticatedLayout>
        <AnimatePresence mode="wait">
          <PageTransition key={location}>
            <Component />
          </PageTransition>
        </AnimatePresence>
      </AuthenticatedLayout>
    );
  }
  return (
    <>
      <Show when="signed-in">
        <AuthenticatedLayout>
          <AnimatePresence mode="wait">
            <PageTransition key={location}>
              <Component />
            </PageTransition>
          </AnimatePresence>
        </AuthenticatedLayout>
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  const tree = (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Access Core Identity",
            subtitle: "Authenticate to view biometrics",
          },
        },
        signUp: {
          start: {
            title: "Initialize Profile",
            subtitle: "Begin your optimization journey",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SubscriptionProvider>
            <TenantProvider>
              {previewMode ? null : <ClerkQueryClientCacheInvalidator />}
              <TooltipProvider>
                <Switch>
                  <Route path="/" component={HomeRedirect} />
                  <Route path="/sign-in/*?" component={SignInPage} />
                  <Route path="/sign-up/*?" component={SignUpPage} />
                  <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
                  <Route path="/checkin"><ProtectedRoute component={Checkin} /></Route>
                  <Route path="/food"><ProtectedRoute component={Food} /></Route>
                  <Route path="/symptoms"><ProtectedRoute component={Symptoms} /></Route>
                  <Route path="/correlations"><ProtectedRoute component={Correlations} /></Route>
                  <Route path="/timeline"><ProtectedRoute component={Timeline} /></Route>
                  <Route path="/reports"><ProtectedRoute component={Reports} /></Route>
                  <Route path="/sleep"><ProtectedRoute component={Sleep} /></Route>
                  <Route path="/habits"><ProtectedRoute component={Habits} /></Route>
                  <Route path="/analytics"><ProtectedRoute component={Analytics} /></Route>
                  <Route path="/recommendations"><ProtectedRoute component={Recommendations} /></Route>
                  <Route path="/predictions"><ProtectedRoute component={Predictions} /></Route>
                  <Route path="/coach"><ProtectedRoute component={Coach} /></Route>
                  <Route path="/pricing"><ProtectedRoute component={Pricing} /></Route>
                  <Route path="/admin"><ProtectedRoute component={Admin} /></Route>
                  <Route path="/superadmin"><ProtectedRoute component={SuperAdmin} /></Route>
                  <Route path="/business"><ProtectedRoute component={Business} /></Route>
                  <Route path="/notifications"><ProtectedRoute component={Notifications} /></Route>
                  <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
                  <Route component={NotFound} />
                </Switch>
                <Toaster
                  position="top-right"
                  richColors
                  toastOptions={{
                    style: {
                      background: "hsl(222 47% 12%)",
                      border: "1px solid hsl(217.2 32.6% 20%)",
                      color: "hsl(210 40% 98%)",
                    },
                  }}
                />
              </TooltipProvider>
            </TenantProvider>
          </SubscriptionProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
  if (previewMode) return <>{tree.props.children}</>;
  return tree;
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
