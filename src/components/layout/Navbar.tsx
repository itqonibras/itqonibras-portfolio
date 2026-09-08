"use client";

import { HomeIdentity } from "@/components/ui/HomeIdentity";
import { NavItem } from "@/components/ui/NavItem";

const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-10 bg-transparent">
      <nav
        className="flex min-h-18 w-full items-center justify-between px-6"
        aria-label="Navigasi utama"
      >
        <NavItem href="#home" ariaLabel="Home">
          {(isHovered) => <HomeIdentity isHovered={isHovered} />}
        </NavItem>
        <ul className="m-0 flex list-none gap-6 p-0 max-[700px]:gap-[0.85rem]">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <NavItem
                href={item.href}
                showDot
                cursorTarget
              >
                {item.label}
              </NavItem>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
