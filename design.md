# Design: Sunil International Public Warehouse

The shared system for public pages. Update it only when the company identity or site direction changes.

## Brand
- Primary blue: `#0D5DA6`, taken from the supplied company logo.
- White backgrounds with light-blue surfaces.
- Dark navy body text and neutral grey supporting text.
- Use the supplied logo image without recoloring, cropping, or redrawing it.

## Product
- Genre: modern-minimal corporate service site.
- Audience: businesses seeking public warehouse storage.
- Main action: contact the company about storage requirements.
- Scope: public warehousing and storage facilities only.
- Do not publish unsupported capacity, dates, locations, contacts, customer names, or certifications.

## Interface
- Vite, React, and TypeScript with the existing warehouse page components.
- Work Sans with a system sans-serif fallback.
- `src/tokens.css` is the design token source; the page consumes the existing shared styles in `public/assets`.
- Prefer real company facility photographs. Until the media endpoint is connected, image slots use disclosed warehouse stand-ins.
