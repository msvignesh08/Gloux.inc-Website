# GLOUX.INC — Calibre GX-01 (Demo Website)

> **Demo Showcase Notice:** This is an interactive 3D horological **demo website** crafted by developer **Phantomstrange** (**M S Vignesh**).

---

## Features
- **3-Pass WebGL Horological Stage (Three.js + GLSL)**:
  - Twilight Mediterranean harbor backdrop with shimmering water and 1980s coastal F1 finish line straightaway.
  - Multi-part 3D Scuderia Ferrari and Oracle Red Bull Formula 1 cars racing across the coastal straight.
  - 15-layer mechanical stopwatch assembly with mirror chrome & satin-brushed steel, internal perlage mainplate, glowing vintage radium lume, live 2.5 Hz escapement, 10:30 flyback reset, and Fresnel spectral edge diffraction on the domed crystal.
- **Liquid Glass & Spectral Edge Diffraction UI**:
  - Light & medium translucent frosted liquid-glass surfaces with chromatic edge refraction highlights.
- **DPDP Act 2023 & Cryptography**:
  - India **Digital Personal Data Protection (DPDP) Act 2023** consent banner and Data Principal Preference Center.
  - Genuine client-side **WebCrypto AES-256-GCM** encryption (`PBKDF2` + `SHA-256` + 96-bit CSPRNG IV) for consent receipts and demo submissions.
  - Strict **TLS 1.3 HTTPS / HSTS** and CSP `upgrade-insecure-requests` headers configured for Vercel edge deployment.
  - Copy, cut, selection, and context-menu protection on editorial text (preserving form inputs).

## Project Structure
```
src/
├── App.tsx                                # Main 3-pass render stage & UI orchestration
├── index.css                              # Typography, drafting paper grain, liquid glass & copy-guard CSS
├── main.tsx                               # React entry point
├── constants/
│   └── horology.ts                        # Movement annotations, chapters, and developer attribution
├── three/
│   ├── harborShader.ts                    # Mediterranean harbor + coastal F1 track GLSL shaders
│   ├── horologyTextures.ts                # Procedural dial, radium, perlage, Geneva & studio IBL textures
│   ├── horologyGeometry.ts                # Spoked gears, club-tooth escape wheel, hands & spiral springs
│   ├── f1Cars.ts                          # Multi-part 3D Ferrari & Red Bull F1 car models + liveries
│   └── buildStopwatch.ts                  # 15-layer stopwatch assembly + Fresnel diffraction crystal
├── components/
│   ├── EngineeringBlueprintSheet.tsx      # Scene 01–03 pixel-locked SVG blueprint & genesis beam
│   ├── SideAccordionMenu.tsx              # Left-side collapsible 4-section accordion & appointment trigger
│   ├── AtelierModals.tsx                  # Allocation chance form (AES-256-GCM) & appointment dialog
│   ├── EditorialSections.tsx              # Engineering, movement cards, craftsmanship & demo credits
│   └── DpdpCookieConsent.tsx              # DPDP Act 2023 & Cookie Preference Center
└── utils/
    └── cryptoSecurity.ts                  # WebCrypto AES-256-GCM encryption/decryption utilities
```

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repository in **Vercel** (`vercel.com/new`) — `vercel.json` automatically configures Vite build (`dist`), SPA routing, and strict TLS/HSTS security headers.
3. Or deploy via CLI:
   ```bash
   npx vercel --prod
   ```

## Deploy to GitHub Pages
- Push to the `main` branch and enable **Settings -> Pages -> Source: GitHub Actions**. The included `.github/workflows/deploy.yml` builds and publishes `./dist` automatically.

---
Crafted by **Phantomstrange (M S Vignesh)** · Portfolio: [msvigneshportfolio.vercel.app](https://msvigneshportfolio.vercel.app/)

