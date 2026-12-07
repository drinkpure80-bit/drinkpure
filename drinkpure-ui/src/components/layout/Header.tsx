import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/DrinkPureUI";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Products", to: "/products" },
  { label: "Plans", to: "/plans" },
  { label: "Compare", to: "/compare" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-[var(--header-height)] w-full bg-background/95 backdrop-blur-sm transition-shadow duration-200",
        scrolled
          ? "border-b border-border-subtle shadow-[var(--shadow-dp-sm)]"
          : "border-b border-border-subtle/60",
      )}
    >
      <div className="dp-container flex h-full items-center justify-between gap-4">
        <BrandLogo />

        {/* Centered pill nav bar inspired by design1 structure */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-border-subtle bg-background px-2 py-1 lg:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{
                className: "text-navy font-medium after:scale-x-100",
              }}
              inactiveProps={{
                className: "text-muted-foreground hover:text-navy after:scale-x-0",
              }}
              className="relative px-4 py-1.5 text-sm no-underline transition-colors hover:no-underline after:absolute after:bottom-0 after:left-4 after:right-4 after:h-[2px] after:rounded-full after:bg-primary after:transition-transform after:duration-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex">
          <Button asChild size="sm">
            <Link to="/account/sign-in">Login</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle text-navy transition-colors hover:bg-brand-soft lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-b border-border-subtle bg-background shadow-[var(--shadow-dp-md)] lg:hidden"
        >
          <div className="dp-container flex flex-col gap-1 py-4">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "bg-brand-soft text-primary font-medium" }}
                inactiveProps={{ className: "text-foreground hover:bg-surface-subtle" }}
                className="rounded-lg px-3 py-2.5 text-base no-underline transition-colors hover:no-underline"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 border-t border-border-subtle pt-4">
              <Button asChild className="w-full">
                <Link to="/account/sign-in">Login</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
