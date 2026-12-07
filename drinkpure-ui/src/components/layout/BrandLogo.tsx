import { Link } from "@tanstack/react-router";
import { siteConfig } from "@/config/site";

export function BrandLogo() {
  return (
    <Link to="/" className="brand-logo" aria-label={`${siteConfig.brandName} home`}>
      <img src="/drinkpure-icon.png" width={36} height={36} alt="" />
      <span>{siteConfig.brandName}</span>
    </Link>
  );
}
