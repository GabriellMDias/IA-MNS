import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import brandMark from "./assets/brand-mark.svg";
import { useModuleNavigation } from "./module-navigation.js";
import "./design/tokens.css";
import "./design/theme.css";

export function ProductLayout({ children }: { children: ReactNode }) {
  const navigation = useModuleNavigation();
  return (
    <div className="product-theme app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand">
            <img src={brandMark} alt="" width="32" height="32" />
            {__PROJECT_NAME__}
          </Link>
          <nav aria-label="Application" className="header-nav">
            {navigation.map((Item, index) => (
              <Item key={index} />
            ))}
            {__ORION_INTERNAL_DOCS__ && <Link to="/docs">Documentation</Link>}
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
    </div>
  );
}
