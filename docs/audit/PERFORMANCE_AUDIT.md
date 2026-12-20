# Performance Audit
## The Little Master's Play Way School

### Bundle Analysis
Production build (`pnpm run build`) succeeded. Chunk sizes:
- `vendor-react`: 162.93 KB (gz 53.29 KB)
- `vendor-motion`: 129.87 KB (gz 42.88 KB)
- `vendor-utils`: 327.10 KB (gz 87.76 KB) — largest
- `vendor-icons`: 20.50 KB (gz 4.70 KB)
- `index`: 224.24 KB (gz 46.56 KB)
- CSS: 42.69 KB (gz 7.51 KB)
Total JS ~864 KB uncompressed.

### Dependencies
- Framer Motion is heavy (~130KB) but used extensively.
- Supabase SDK bundled in vendor-utils (~327KB) even when unused.
- No tree-shaking concerns beyond standard Vite.

### Image Optimisation
- `public/logo.png` is 1.47 MB (unoptimized PNG). Used in navbar, footer, admin, home.
- `assets/Dress.png` is 177 KB.
- No WebP/AVIF variants; no responsive `srcset`.
- Only 2 images use `loading="lazy"`.

### Rendering Performance
- Large single-file components (Home.tsx ~43KB) may cause re-render overhead.
- No memoization (`React.memo`) observed.
- Scroll handlers in Navbar without throttling (minor).

### Animation Overhead
- Infinite animations: `animate-spin` (top banner), `animate-ping`, floating keyframes.
- No reduced-motion support.
- Framer Motion animations on many elements.

### Mobile Performance
- Not runtime-tested on devices.
- Heavy bundle + large logo likely impacts mobile LCP.
- Cloudflare Pages edge delivery helps.

### Recommended Optimisations
1. Compress/convert logo to WebP and reduce dimensions; add lazy loading.
2. Add `loading="lazy"` to below-fold images.
3. Split Supabase SDK into async chunk or dynamic import.
4. Add `prefers-reduced-motion` handling.
5. Throttle scroll listener.
6. Consider code-splitting admin routes (already separate bundle? Admin is in main index chunk; could lazy load).
7. Add pagination to admin lists and gallery.