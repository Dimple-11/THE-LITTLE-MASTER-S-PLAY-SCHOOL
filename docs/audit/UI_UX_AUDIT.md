# UI/UX Audit
## The Little Master's Play Way School

### Design Strengths
- Cohesive, playful brand palette defined in `tailwind.config.js` (sunshine yellow, tangerine orange, red, royal blue, chalkboard green, warm cream, dark brown).
- Official logo preserved and used consistently (`public/logo.png`) across Navbar, Footer, Admin login/layout, Home welcome.
- Rich hand-crafted vector illustrations (`src/components/illustrations/*`) instead of fabricated photos.
- Empty gallery state with illustration (`EmptyGalleryIllustration`).
- Responsive Tailwind utilities throughout; mobile drawer navigation.
- Clear visual hierarchy on Home with sectioned layout.
- Playful shadows (`shadow-playful-*`) and rounded corners consistent with preschool identity.
- Google Fonts (Baloo 2, Fredoka, Quicksand) loaded with `display=swap`.

### Visual Inconsistencies
- Button styles vary (gradient, solid, outline) across pages; no shared Button component.
- Some admin modules use `alert()` for validation (GalleryModule) instead of inline messages.
- Inconsistent spacing between sections (max-w-7xl vs max-w-6xl).
- Mixed emoji usage in mobile nav and headings vs icon-based desktop nav.

### Branding Issues
- `assets/Dress.png` (uniform reference) is not used anywhere; uniform influence on design is limited to color tokens only.
- No dedicated "Our Story"/facility photography; acceptable given no real photos, but visual variety relies solely on illustrations.

### Missing Sections
- No scroll-reveal animations between sections.
- No page transition animations.
- No per-page dynamic metadata/OG images.
- No dark/contrast or high-contrast mode.

### Responsive Problems
- Not runtime-verified; potential overflow from large 1.4MB logo and fixed widths.
- Mobile menu max height `max-h-[80vh]` may clip on small screens (not verified).
- Admin sidebar fixed width 288px may crowd small tablets (md breakpoint).

### Animation Issues
- No `prefers-reduced-motion` support; all users receive full animation.
- Framer Motion used heavily; bundle impact ~130KB.
- `animate-spin` on Sparkles in top banner (infinite) and `animate-ping` may be distracting.
- No scroll-triggered reveals.

### Accessibility Issues
- No skip-to-content link.
- No focus trap in modal (`AdmissionModal`); keyboard users may tab behind overlay.
- Dropdowns triggered by hover only on desktop (no click/keyboard toggle).
- Limited ARIA attributes (aria-label on menu toggle only).
- Color contrast of some light text on cream not verified.
- Admin login password field placeholder contains control characters ("...").

### Recommended Improvements
- Introduce a shared Button component and design tokens usage audit.
- Add `prefers-reduced-motion` media query handling and `useReducedMotion`.
- Implement focus trap and ESC handling in AdmissionModal.
- Add keyboard-accessible dropdown toggles.
- Add per-page titles via React Helmet or document.title effects.
- Optimize logo image (WebP, smaller).
- Add scroll-reveal sparingly for section entrances.