# 3D storytelling: slide-deck MVP

**Status:** implemented. This document records the design rationale, slide outline, and follow-up checks.

## Design direction

The portfolio already has interactive 3D models, a project carousel, real-work evidence, and the required Three.js / React Three Fiber / GSAP dependencies. The main gap was that those experiences felt like separate objects to explore rather than one guided story.

The featured **Signed INT8 GAN Accelerator** is now presented as a seven-frame case file. The high-contrast yellow, black, red, halftone, and editorial-panel treatment takes broad inspiration from energetic game interfaces such as Persona 4, while keeping the layout, copy, and illustrations original. No Persona logos, characters, screenshots, or other game assets are used.

The slide deck supplements—not replaces—the regular portfolio page. It does not lock or hijack scrolling. The project gallery, résumé, evidence, and contact sections remain normal page content.

## Storyboard

| Frame | Story beat | Visual / evidence |
| --- | --- | --- |
| 00 · Opening | Introduce the journey from logic to silicon. | Interactive conceptual chip-package model; clearly labelled as not a physical floorplan. |
| 01 · Problem | Explain the design constraint. | A typographic 784-pixel visual cue; the source text comes from the featured case-study data. |
| 02 · Architecture | Show the compute fabric. | The conceptual 3D package opens to a 4×4 die view. The accompanying text names the 4×4 PE array, SRAM buffers, controller, and serial host interface. |
| 03 · Optimization | Make the trade-offs legible. | Metrics sourced from `featuredCaseStudy.metrics`, including result-buffer area and SRAM macro count. |
| 04 · Verification | Show that the result was checked, not just rendered. | Bit-exact comparison, nine STA corners, and reported sign-off checks. No fabricated waveform or pretend test output. |
| 05 · Measured result | Contrast illustration with project evidence. | Actual `/GDSLayouting.png` with the existing lightbox, reported implementation metrics, presentation and paper links. |
| 06 · Afterword | Show that other work has its own context. | Supplied IGOR prototype photo and its own metrics. The slide explicitly presents IGOR as a separate project, not a continuation of the GAN accelerator. |

## Implementation map

- `src/components/story/StorySlides.tsx` owns the seven-frame deck and uses `featuredCaseStudy.stages` and `featuredCaseStudy.metrics` as the content source of truth.
- `src/App.tsx` mounts the deck after the hero and before the project exhibition. The hero's primary CTA starts the story; the dock includes a **Story** destination.
- Previous/next buttons, seven frame markers, Arrow keys, Page Up/Page Down, Home, and End navigate the slides. Slide changes use the existing full-screen Persona-inspired blade-cut transition; reduced-motion users still get every frame and can use all controls without the cut, slide-transition animation, or automatic model motion.
- `src/components/three/ProjectStage3D.tsx` accepts an optional `storyStep` to stage the package's exploded view. Existing callers retain their previous default. The story scene is lazy and only mounted while its section is visible; a CSS chip illustration remains when WebGL is unavailable or fails.
- `src/lib/webgl.ts` and `src/components/three/layerLabels.ts` are reused for WebGL capability detection and layer labels; the story does not add duplicate copies.
- `src/styles/story-slides.css` scopes the editorial art direction to the deck; it does not replace the site's existing color system.

## Guardrails

- Keep real evidence distinct from conceptual 3D; use explicit captions and factual data only.
- Keep each project's metrics with its own project. In particular, do not imply that IGOR is part of the GAN accelerator work.
- Preserve normal page scrolling, direct navigation, keyboard access, visible focus, readable text, and the non-WebGL path.
- Keep 3D limited to the opening and architecture frames, pause/unmount it when the story is offscreen, and respect `prefers-reduced-motion`.
- Do not add autoplay sound or make essential information available only through an animation.

## Follow-up verification

- Inspect the live preview at desktop and narrow mobile sizes; check that the dock does not cover the slide controls and that the physical-result slide still fits its content.
- Test direct frame selection, Arrow/Page navigation, focus after changing slides, reduced motion, WebGL fallback, image lightbox, and the links to gallery/contact/resources.
- Run `npm run lint` and `npm run build` after future story or visual changes.
