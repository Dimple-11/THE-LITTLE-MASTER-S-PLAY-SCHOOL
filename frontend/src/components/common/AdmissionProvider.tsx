'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AdmissionEnquiry } from '@/types';

type AdmissionClass = AdmissionEnquiry['interested_class'];

const AdmissionModal = dynamic(() => import('./AdmissionModal').then(module => module.AdmissionModal));
const AdmissionContext = createContext<((selectedClass?: AdmissionClass) => void) | null>(null);

interface AdmissionProviderProps {
  children: ReactNode;
  classes: AdmissionClass[];
  isOpen: boolean;
  session?: string;
}

export function AdmissionProvider({ children, classes, isOpen, session }: AdmissionProviderProps) {
  const pathname = usePathname();
  const [previousPathname, setPreviousPathname] = useState(pathname);
  const [selection, setSelection] = useState<AdmissionClass | null>(null);

  if (pathname !== previousPathname) {
    setPreviousPathname(pathname);
    setSelection(null);
  }

  useEffect(() => {
    function close() { setSelection(null); }
    window.addEventListener('hashchange', close);
    window.addEventListener('popstate', close);
    return () => {
      window.removeEventListener('hashchange', close);
      window.removeEventListener('popstate', close);
    };
  }, []);

  const open = isOpen && classes.length > 0
    ? (selectedClass?: AdmissionClass) => setSelection(
        selectedClass && classes.includes(selectedClass) ? selectedClass : classes[0],
      )
    : null;

  return (
    <AdmissionContext.Provider value={open}>
      {children}
      {open && selection && (
        <AdmissionModal
          onClose={() => setSelection(null)}
          defaultClass={selection}
          session={session}
          classes={classes}
        />
      )}
    </AdmissionContext.Provider>
  );
}

interface AdmissionButtonProps {
  children: ReactNode;
  className?: string;
  program?: AdmissionClass;
  onOpen?: () => void;
}

export function AdmissionButton({ children, className, program, onOpen }: AdmissionButtonProps) {
  const open = useContext(AdmissionContext);
  if (!open) return null;

  return (
    <button type="button" className={className} onClick={() => {
      onOpen?.();
      open(program);
    }}>
      {children}
    </button>
  );
}
