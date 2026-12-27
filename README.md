# Portal Shift

A self-contained **3D first-person portal puzzle game** featuring **100 test chambers across 6 sectors**, real-time see-through WebGL portals, momentum flings, laser-through-portal redirection, Prism Cubes, Security Grates, animated Emancipation Grids (Fizzlers), cycling elevators, procedural textures, synthesized Web Audio SFX, and dedicated **Android / Samsung Galaxy S25 Ultra** touch controls.

Built with zero external runtime dependencies — the entire game bundles into a single **~138 KB** HTML file and a **~138 KB** offline Android APK.

## Features

- **100 Verified Chambers (6 Sectors):**
  - **Awakening (01–15):** Classic onboarding (fixed portal → single portal → dual portals → Security Grate vaults → high ledges → acid pits → Fizzlers → momentum fling → bounce pads → lasers → Prism Cubes → cycling elevator → vertical shaft → Core Finale)
  - **Kinetic Lab (16–30):** Momentum flings & bounce pad chains
  - **Optics Bay (31–45):** Laser-through-portal routing, Security Grates & Prism Cubes
  - **Emancipation (46–60):** Multi-room Fizzler bypass & dual-cube relays
  - **Elevation (61–80):** Cycling elevators, towers & suspended sky islands
  - **Master Aperture (81–100):** Multi-mechanic finales culminating in **Chamber 100 — Omega Core**
- **Real-Portal Physics Rules:**
  - Portal shots pass straight through **Fizzlers** and **Security Grates** (carrying/throwing a cube through a Fizzler dissolves and respawns it)
  - Held-cube raycast clamping prevents clipping into walls, glass, grates, or floors
  - Controlled gentle drop with dead-stop ground friction (no unwanted sliding) + separate **Toss** (`G` / `TOSS`) and **Prism Rotate** (`T` / `ROT`) controls
  - Standable solid cubes & cube-to-cube separation
- **Upgraded WebGL Renderer:**
  - Live offscreen FBO see-through portals (`Fast 448px` / `High 720px` / `Ultra 1024px`)
  - 512×512 procedural textures (ceramic panels, brushed riveted steel, diamond Security Grates, traction floors, weighted/prism cubes, circular Aperture blast doors)
  - Ambient occlusion, Blinn-Phong specular & Fresnel rim sheen, recessed ceiling LED fixtures, dynamic Blue/Orange portal lighting, floating dust motes, muzzle flash, tractor-beam tether, and animated scanline Fizzlers
- **Android / Samsung S25 Ultra Controls:**
  - Floating dynamic left thumbstick (auto-sprint on outer edge)
  - Velocity-curved 120Hz right-side drag-to-look
  - Ergonomic thumb arc (**Blue / Orange / Use / Jump**, plus contextual **Toss** & **Rot** buttons)
  - Fullscreen `sensorLandscape`, punch-hole cutout (`SHORT_EDGES`), `targetSdkVersion 35` (Android 15), universal 64-bit-safe DEX, **zero permissions** (100% offline)
- **Built-in Accessibility & EU/US/India Privacy Compliance:**
  - **Reduced Flash Effects** & **High-Contrast Crosshair** toggles
  - **Export Local Data (JSON)** & **Delete All Local Data** controls (GDPR Art. 17/20 & DPDP Act 2023)
  - See [COMPLIANCE.md](./COMPLIANCE.md) and [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)

## Download & Play

- **Android APK (v2.1.0, Android 7.0–15 / S25 Ultra):** Download `PortalShift.apk` from the **Releases** tab on GitHub.
- **Desktop / Web Browser:** Open [`index.html`](./index.html) directly in Chrome, Firefox, Edge, or Safari (no server required).

## Controls

| Action | Desktop | Android Touch |
|---|---|---|
| Move / Sprint | `WASD` / `Shift` | Floating left thumbstick (outer edge = sprint) |
| Look | Mouse (pointer lock or drag) | Drag right half of screen |
| Blue / Orange Portal | `LMB` / `Q` and `RMB` / `E` | **Blue** / **Orange** arc buttons |
| Grab / Gentle Drop | `F` | **Use** / **Drop** |
| Toss Cube | `G` | **Toss** (shown while holding cube) |
| Rotate Prism Cube | `T` | **Rot** (shown while holding Prism Cube) |
| Jump | `Space` | **Jump** |
| Hint / Reset / Menu | `H` / `R` / `Esc` | Top HUD buttons |

## Build & Verify

```bash
# Run automated 100-chamber geometry, signal & laser audit
node audit_levels.js

# Re-bundle engine.html + levels.js -> index.html & android/assets/index.html
python3 build_game.py

# Build & sign PortalShift.apk (requires Android SDK 35 & your own keystore)
KEYSTORE=/path/to/your.jks KEY_ALIAS=your_alias KEY_PASS=your_pass ./android/build_apk.sh
```

## Compliance, Privacy & Disclaimers

This game is **100% offline** with zero ads, cookies, analytics, accounts, or network permissions.

- **EU / US / India Compliance Matrix:** [COMPLIANCE.md](./COMPLIANCE.md)
- **Zero-Collection Privacy Policy:** [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)
- **Safety, Liability, Non-Affiliation & Sideloading Disclaimers:** [DISCLAIMERS.md](./DISCLAIMERS.md)

> **Non-Affiliation:** Portal Shift is an independent original game, not affiliated with or endorsed by Valve Corporation, Heaval, Samsung Electronics, Google LLC, or Anthropic, PBC. Provided **"AS IS"** without warranty — see [DISCLAIMERS.md](./DISCLAIMERS.md).

## License

Licensed under the **MIT License with No-Claude Restriction** — see [LICENSE](./LICENSE). Note that adding the No-Claude restriction makes this a custom MIT-based source-available license rather than pure OSI-approved MIT.
