import type { ReactNode } from "react";

export function ProductLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <main className="main-content product-main">{children}</main>
    </div>
  );
}
