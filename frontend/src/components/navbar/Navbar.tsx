'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AdmissionButton } from '@/components/common/AdmissionProvider';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import type { Program } from '@/types';

const groups = [
  { title: 'About Us', links: [
    ['About our school', '/about'], ['Our story', '/about/story'],
    ['Vision and mission', '/about/philosophy'], ["Principal’s message", '/about/principal'],
    ['Facilities', '/about/facilities'],
  ] },
  { title: 'Academics', links: [
    ['All programs', '/academics'], ['Playgroup', '/academics/playgroup'],
    ['Nursery', '/academics/nursery'], ['Junior KG', '/academics/lkg'],
    ['Senior KG', '/academics/ukg'], ['Learning approach', '/academics/approach'],
  ] },
  { title: 'Life at School', links: [
    ['Activities', '/activities'], ['Celebrations', '/celebrations'],
    ['Gallery', '/gallery'], ['Events', '/events'],
  ] },
  { title: 'Admissions', links: [
    ['Admissions overview', '/admissions'], ['Admission process', '/admissions/process'],
    ['Age eligibility', '/admissions/eligibility'], ['Documents required', '/admissions/documents'],
    ['FAQs', '/admissions/faqs'],
  ] },
  { title: 'Parents', links: [
    ['Parents’ corner', '/parents'], ['School uniform', '/#school-uniform'],
    ['FAQs', '/admissions/faqs'],
  ] },
];

interface NavbarProps {
  programs: Program['slug'][];
}

export function Navbar({ programs }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [previousPathname, setPreviousPathname] = useState(pathname);

  if (pathname !== previousPathname) {
    setPreviousPathname(pathname);
    setMobileOpen(false);
    setDropdown(null);
  }

  function close() {
    setMobileOpen(false);
    setDropdown(null);
  }

  useEffect(() => {
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);

  return (
    <header ref={header} className="school-header" onKeyDown={event => {
      if (event.key !== 'Escape') return;
      if (dropdown) {
        header.current?.querySelector<HTMLButtonElement>('.school-nav [aria-expanded="true"]')?.focus();
        setDropdown(null);
      } else if (mobileOpen) {
        close();
        menuButton.current?.focus();
      }
    }}>
      <div className="school-width school-bar">
        <Link href="/" className="school-wordmark" onClick={close}>
          <Image src="/logo.png" alt="" width={52} height={66} />
          <span>The Little Master’s<small>Play Way School</small></span>
        </Link>
        <button ref={menuButton} className="school-menu" aria-expanded={mobileOpen}
          aria-controls="school-links" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => { setMobileOpen(!mobileOpen); setDropdown(null); }}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <nav id="school-links" className={mobileOpen ? 'school-nav expanded' : 'school-nav'} aria-label="Main">
          <Link href="/" onClick={close} aria-current={pathname === '/' ? 'page' : undefined}>Home</Link>
          {groups.map(({ title, links }, index) => {
            const dropdownId = `school-dropdown-${index}`;
            return (
              <div key={title} className="school-group" onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDropdown(null);
              }}>
                <button type="button" aria-expanded={dropdown === title} aria-controls={dropdownId}
                  className={links.some(([, url]) => url === pathname) ? 'current' : ''}
                  onClick={() => setDropdown(dropdown === title ? null : title)}>
                  {title} <ChevronDown size={14} strokeWidth={2.5} />
                </button>
                <div id={dropdownId} className="school-dropdown" hidden={dropdown !== title}>
                  {links.filter(([, url]) => !/\/academics\/(playgroup|nursery|lkg|ukg)$/.test(url)
                    || programs.some(slug => url === `/academics/${slug}`)).map(([label, url]) => (
                    <Link key={url} href={url} onClick={close} aria-current={pathname === url ? 'page' : undefined}>
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
          <Link href="/contact" onClick={close} aria-current={pathname === '/contact' ? 'page' : undefined}>Contact</Link>
        </nav>
        <AdmissionButton className="school-action sunshine" onOpen={close}>
          Enquire Now <ArrowUpRight size={19} strokeWidth={2.6} />
        </AdmissionButton>
      </div>
    </header>
  );
}
