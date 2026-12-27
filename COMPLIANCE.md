# Regulatory Compliance Summary — Portal Shift (EU / US / India)

> **Disclaimer:** This document is technical and product compliance documentation describing how Portal Shift is engineered. It is **not** formal legal advice.

Portal Shift is designed to be **compliant by minimization**: it is a free, offline, single-player puzzle game containing **no user accounts, no servers, no ads, no analytics, no cookies, no in-app purchases, and zero network permissions** (`AndroidManifest.xml` declares no `INTERNET`, location, storage, camera, microphone, or contacts permissions).

---

## European Union (EU / EEA)

| Framework | Status | Implementation in Portal Shift |
|---|---|---|
| **GDPR (Reg. 2016/679)** | Aligned | Zero personal data is collected, transmitted, or processed on any remote server. |
| **GDPR Art. 17 (Right to Erasure)** | Implemented | In-game **Privacy & Legal → Delete All Local Data** permanently erases `localStorage`. |
| **GDPR Art. 20 (Data Portability)** | Implemented | In-game **Privacy & Legal → Export Local Data (JSON)** downloads local save data. |
| **ePrivacy / Cookie Directive** | N/A (Zero cookies) | Zero cookies, zero advertising identifiers, zero third-party tracking scripts. |
| **EU Accessibility Act (Dir. 2019/882)** | Aligned | Includes **Reduced Flash Effects**, **High-Contrast Crosshair**, adjustable sensitivity, haptics toggle, audio mute, and keyboard/mouse/touch support. |
| **Photosensitivity / Safety** | Included | Clear flashing-lights warning on the Title screen and inside the in-game Legal modal. |
| **Age Rating Guidance** | PEGI 3 equivalent | Mild sci-fi puzzle hazards only; no blood, violence, chat, or microtransactions. |

---

## United States (US)

| Framework | Status | Implementation in Portal Shift |
|---|---|---|
| **COPPA (16 CFR Part 312)** | Compliant by design | Collects zero personal information from anyone, including children under 13. |
| **CCPA / CPRA (California)** | Compliant by design | No personal information is collected, sold, shared, or used for cross-context behavioral advertising. |
| **CalOPPA** | Satisfied | Clear [Privacy Policy](./PRIVACY_POLICY.md) accessible in-repo and inside the game UI. |
| **ADA / CVAA Accessibility** | Aligned | Customizable controls, sensitivity slider, Reduced Flash Effects, High-Contrast Crosshair, and visual+audio cues. |
| **Age Rating Guidance** | ESRB E equivalent | Offline puzzle gameplay with no user-generated content, chat, ads, or loot boxes. |

---

## India

| Framework | Status | Implementation in Portal Shift |
|---|---|---|
| **DPDP Act 2023 (Digital Personal Data Protection Act)** | Aligned | Strict data minimization: no personal data leaves the user's device; plain-language notice provided inside the app; one-tap local erasure implemented. |
| **IT Rules (Intermediary Guidelines / Online Gaming)** | Aligned | Not a real-money game or online multiplayer intermediary — free offline single-player puzzle app with zero deposits, wagers, loot boxes, or in-app purchases. |
| **CERT-In / Security Hygiene** | Aligned | Zero runtime external dependencies, zero dynamic code loading, zero network attack surface, Android API 35 targeting with v2+v3 APK signatures. |
| **Grievance Redressal / Contact** | Provided | Report privacy, safety, or accessibility concerns via GitHub Issues: `https://github.com/kakarla500/portal-shift/issues`. |
| **Age Rating Guidance** | IARC 3+ equivalent | Family-friendly sci-fi puzzle game. |

---

## Open-Source & Licensing Notice

- **Zero external runtime libraries** are bundled in the game or APK.
- Custom WebGL 3D engine, procedural textures, Web Audio synthesizer, and 100 original test chambers inspired by the portal-puzzle genre (no copyrighted third-party game assets or map files included).
- Released under the **MIT License with No-Claude Restriction** — see [LICENSE](./LICENSE).
- Full warranty, liability, non-affiliation, health, sideloading, save-loss, and fork disclaimers are listed in [DISCLAIMERS.md](./DISCLAIMERS.md).
