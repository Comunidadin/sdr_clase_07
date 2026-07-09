"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";

const NAV = [
  { label: "Dashboard", icon: "dashboard", href: "/dashboard", match: (p: string) => p === "/dashboard" || p === "/" },
  { label: "Lead Inbox", icon: "chat_bubble", href: "/leads", match: (p: string) => p.startsWith("/leads") },
  { label: "Rules Engine", icon: "rule", href: "/rules", match: (p: string) => p.startsWith("/rules") },
  { label: "API Settings", icon: "settings", href: "/settings", match: (p: string) => p.startsWith("/settings") },
];

export function Sidebar() {
  const pathname = usePathname() ?? "/dashboard";

  return (
    <aside className="fixed h-screen w-72 left-0 top-0 bg-surface flex flex-col border-r border-outline-variant shadow-sm z-50">
      {/* Header */}
      <div className="p-stack-lg border-b border-outline-variant">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-DEFAULT bg-primary flex items-center justify-center text-on-primary font-bold">
            L
          </div>
          <div>
            <h2 className="text-headline-sm font-headline-sm text-primary">LeadFlow Pro</h2>
            <p className="font-label-sm text-label-sm text-outline">Enterprise SDR</p>
          </div>
        </div>
        <button className="w-full mt-stack-md bg-primary text-on-primary font-label-md text-label-md py-2 px-4 rounded-DEFAULT hover:bg-primary-container transition-colors shadow-sm flex items-center justify-center gap-2">
          <Icon name="add" className="text-[18px]" /> New Broadcast
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto py-stack-md">
        <ul className="space-y-1">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={
                    active
                      ? "flex items-center gap-3 px-stack-lg py-3 text-primary font-bold border-r-4 border-primary bg-surface-container-low transition-all"
                      : "flex items-center gap-3 px-stack-lg py-3 text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                  }
                >
                  <Icon name={item.icon} />
                  <span className="font-body-md text-body-md">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-outline-variant p-stack-md">
        <ul className="space-y-1">
          <li>
            <a className="flex items-center gap-3 px-stack-md py-2 text-on-surface-variant hover:bg-surface-container-highest transition-colors rounded-DEFAULT font-body-sm text-body-sm" href="#">
              <Icon name="help" className="text-[20px]" /> Help Center
            </a>
          </li>
          <li>
            <a className="flex items-center gap-3 px-stack-md py-2 text-on-surface-variant hover:bg-surface-container-highest transition-colors rounded-DEFAULT font-body-sm text-body-sm" href="#">
              <Icon name="person" className="text-[20px]" /> Account
            </a>
          </li>
        </ul>
      </div>
    </aside>
  );
}
