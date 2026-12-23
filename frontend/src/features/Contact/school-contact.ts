import type { SchoolSettings } from '@/types';

function campusMapUrl(configured?: string) {
  if (!configured) return null;
  try {
    const url = new URL(configured);
    const path = url.pathname.replace(/\/+$/, '');
    const hasLocation = (path && path !== '/maps') || url.search;
    return url.protocol === 'https:' && !url.username && !url.password && hasLocation ? url.href : null;
  } catch {
    return null;
  }
}

export function schoolContact(settings: SchoolSettings) {
  const phone = settings.phone.trim();
  const dialNumber = phone.replace(/[\s().-]/g, '');
  const whatsapp = settings.whatsapp.trim();
  const whatsappNumber = whatsapp.replace(/\D/g, '');
  const email = settings.email.trim();

  return {
    address: settings.address.trim(),
    timings: settings.timings.trim(),
    phone: /^\+?\d+$/.test(dialNumber) ? { label: phone, href: `tel:${dialNumber}` } : null,
    whatsapp: whatsappNumber ? { label: whatsapp, href: `https://wa.me/${whatsappNumber}` } : null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { label: email, href: `mailto:${email}` } : null,
    mapUrl: campusMapUrl(settings.google_maps_url),
  };
}
