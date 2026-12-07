import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyCTA } from "@/components/layout/StickyCTA";
import { Button } from "@/components/ui/DrinkPureUI";
import { siteConfig } from "@/config/site";

function NotFoundComponent() {
  return (
    <section className="dp-section bg-background">
      <div className="dp-container flex min-h-[55vh] flex-col items-center justify-center text-center">
        <span className="dp-eyebrow">Error 404</span>
        <h1 className="text-6xl font-semibold text-navy sm:text-7xl">Page not found</h1>
        <p className="mt-3 max-w-md text-sm text-ink-secondary sm:text-base">
          The page or product you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="md">
            <Link to="/">Back to Home</Link>
          </Button>
          <Button asChild variant="outline" size="md">
            <Link to="/products">Explore Products</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: siteConfig.brandName },
      {
        name: "description",
        content:
          "Premium alkaline water delivered on schedule to modern corporate offices. 20L jars, desk bottles, meeting packs, and boardroom glass.",
      },
      { name: "author", content: "DrinkPure" },
      { property: "og:title", content: "DrinkPure | Corporate Alkaline Water Supply" },
      {
        property: "og:description",
        content: "Premium alkaline water delivered on schedule to modern corporate offices.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/drinkpure-icon.png", type: "image/png", sizes: "64x64" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isAdminPage = useRouterState({
    select: ({ matches }) => matches.some(({ routeId }) => routeId.startsWith("/admin/")),
  });

  return (
    <QueryClientProvider client={queryClient}>
      <a href="#main" className="dp-skip-link">
        Skip to content
      </a>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        {!isAdminPage && <Header />}
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        {!isAdminPage && <Footer />}
        {!isAdminPage && <StickyCTA />}
      </div>
    </QueryClientProvider>
  );
}
