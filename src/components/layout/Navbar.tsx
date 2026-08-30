const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-10 bg-transparent">
      <nav
        className="mx-auto flex min-h-18 w-[calc(100%-3rem)] max-w-6xl items-center justify-between max-[700px]:w-[calc(100%-2rem)]"
        aria-label="Navigasi utama"
      >
        <a
          className="text-[0.9rem] font-bold uppercase tracking-[0.08em] no-underline"
          href="#home"
        >
          Itqon Ibras
        </a>
        <ul className="m-0 flex list-none gap-6 p-0 max-[700px]:gap-[0.85rem]">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <a
                className="-m-2 p-2 text-[0.9rem] text-secondary no-underline transition-colors duration-150 hover:text-primary focus-visible:text-primary max-[700px]:text-[0.8rem]"
                href={item.href}
                data-cursor-target=""
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
