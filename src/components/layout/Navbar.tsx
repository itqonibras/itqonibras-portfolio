const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Navigasi utama">
        <a className="brand" href="#home">
          Itqon Ibras
        </a>
        <ul className="nav-links">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <a className="nav-link" href={item.href}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
