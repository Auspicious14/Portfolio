import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PROFILE } from "../../data/portfolio";

const LINKS = [
  { name: "Systems", href: "#systems" },
  { name: "Playground", href: "#playground" },
  { name: "Stack", href: "#stack" },
  { name: "Activity", href: "#activity" },
  { name: "Contact", href: "#contact" },
];

export const NavBar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${scrolled || open ? "border-b border-line bg-bg/85 backdrop-blur-md" : ""}`}>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5" aria-label="Primary">
        <a href="#top" className="font-mono text-sm font-bold">
          <span className="text-accent">~/</span>
          {PROFILE.handle.toLowerCase()}
          <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[3px] bg-accent animate-blink" />
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="font-mono text-xs text-mute transition-colors hover:text-accent">
              {l.name}
            </a>
          ))}
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn !py-1.5 !text-xs">
            GitHub
          </a>
        </div>

        <button className="p-2 text-mute md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-line px-6 pb-5 md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 font-mono text-sm text-mute hover:text-accent">
              {l.name}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
