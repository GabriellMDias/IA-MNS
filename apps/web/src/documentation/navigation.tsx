import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
export function DocLink({
  id = "",
  hash,
  children,
  className,
  current,
  group,
}: {
  id?: string;
  hash?: string;
  children: ReactNode;
  className?: string;
  current?: boolean;
  group?: string;
}) {
  const props = {
    hash,
    search: group ? { group } : {},
    activeOptions: { exact: true },
    className,
    "aria-current": current ? "page" : undefined,
    children,
  } as const;
  return id ? (
    <Link to="/docs/$" params={{ _splat: id }} {...props} />
  ) : (
    <Link to="/docs" {...props} />
  );
}
