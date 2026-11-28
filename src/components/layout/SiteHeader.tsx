"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ARTICLE_PATH } from "@/content/articles";
import { CompareLink, COMPARE_PATH } from "@/components/ui/CompareLink";
import { CloseIcon, MenuIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { Wordmark } from "@/components/ui/Wordmark";
import styles from "./SiteHeader.module.css";

type NavItem = { label: string; href: string; isCompare?: boolean };

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/home" },
  { label: "How it works", href: "/home#how-it-works" },
  { label: "Rates guide", href: ARTICLE_PATH },
  { label: "Compare by age", href: COMPARE_PATH, isCompare: true },
];

const DESKTOP_QUERY = "(min-width: 64rem)";

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const current = item.href === pathname ? "page" : undefined;
  const props = { className: styles.navLink, "aria-current": current, onClick: onNavigate } as const;
  return item.isCompare ? (
    <CompareLink href={item.href} {...props}>
      {item.label}
    </CompareLink>
  ) : (
    <Link href={item.href} {...props}>
      {item.label}
    </Link>
  );
}

/**
 * Site header used by the homepage and article. On narrow screens the nav
 * collapses into a disclosure menu: Escape or an outside click closes it and
 * returns focus to the toggle.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = () => desktop.matches && setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={headerRef} className={styles.header} data-open={open || undefined}>
      <div className={`container ${styles.bar}`}>
        <Wordmark />

        <nav aria-label="Main" className={styles.desktopNav}>
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink item={item} pathname={pathname} />
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <CompareLink className={`btn btn-primary ${styles.cta}`}>Compare my options</CompareLink>
          <button
            ref={toggleRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            <span>{open ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      <nav id={menuId} aria-label="Main" className={styles.mobileNav} hidden={!open}>
        <div className="container">
          <ul className={styles.mobileList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink item={item} pathname={pathname} onNavigate={close} />
              </li>
            ))}
          </ul>
          <CompareLink className="btn btn-primary btn-lg btn-block" onClick={close}>
            Compare my options <ArrowRightIcon />
          </CompareLink>
        </div>
      </nav>
    </header>
  );
}
