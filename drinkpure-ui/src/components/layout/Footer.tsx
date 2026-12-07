import { Link } from "@tanstack/react-router";
import footerSkyline from "@/assets/footer-indian-skyline.png";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { siteConfig } from "@/config/site";
import { products } from "@/data/products";

const companyLinks = [
  { label: "Corporate Plans", to: "/plans" },
  { label: "Savings Calculator", to: "/compare" },
  { label: "About Us", to: "/about" },
  { label: "Request a Quote", to: "/contact" },
] as const;

export function Footer() {
  const { brandName, contact } = siteConfig;

  return (
    <footer id="site-footer" className="site-footer">
      <div className="dp-container">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <BrandLogo />
            <p className="site-footer-description">
              Clean, balanced alkaline water delivered on schedule to modern corporate offices.
            </p>
            <p className="site-footer-legal">
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </p>
            <nav aria-label="Legal" className="site-footer-legal-links">
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
            </nav>
          </div>

          <nav aria-labelledby="footer-products">
            <h2 id="footer-products" className="site-footer-heading">
              Products
            </h2>
            <ul className="site-footer-links">
              {products.map((product) => (
                <li key={product.slug}>
                  <Link to="/products/$slug" params={{ slug: product.slug }}>
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-company">
            <h2 id="footer-company" className="site-footer-heading">
              Company
            </h2>
            <ul className="site-footer-links">
              {companyLinks.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer-contact">
            <h2 className="site-footer-heading">Contact</h2>
            <address className="site-footer-links">
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <p>{contact.address}</p>
            </address>
          </div>
        </div>
      </div>
      <div className="site-footer-art">
        <img src={footerSkyline} alt="" width={1800} height={374} loading="lazy" decoding="async" />
      </div>
    </footer>
  );
}
