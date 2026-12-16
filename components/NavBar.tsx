"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pageLinks = [
  { href: "/", label: "Home" },
  { href: "/demo", label: "Demo" },
  { href: "/api-test", label: "API Test" },
] as const;

const tasksHref = "/api/tasks";

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="border-border bg-header border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight transition-colors duration-200 hover:text-slate-600"
        >
          Task Manager
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center justify-end gap-1">
            {pageLinks.map((link) => {
              const active = pathname === link.href;
              const className = `rounded-lg px-3 py-1.5 text-sm font-medium transition duration-200 ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={className}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <a
                href={tasksHref}
                aria-current={pathname === tasksHref ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition duration-200 ${
                  pathname === tasksHref
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                Tasks
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
