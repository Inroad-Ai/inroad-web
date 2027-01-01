---
name: ui-design-playbook
description: Use when building, restyling or reviewing any screen, component, theme or landing page in introlee-web. Rules for hierarchy, spacing, typography, motion, states and accessibility, plus how they map onto IntroLee's own tokens.
---

# UI and design engineering playbook

Build modern, professional, non-generic interfaces. Prefer restraint, consistency, purposeful motion and context-aware choices over decoration or default AI looks.

## How this applies in introlee-web

Read this first. The playbook is general. This repo already has a design system, and it wins where the two differ.

- `styles/tokens.css` is the only source of colour, type, spacing and elevation. Add or change a design value there and in `tailwind.config.ts`. No hex, `rgb()`, arbitrary pixel values or inline colours outside `tokens.css` and `components/ui/`.
- Components are two-tier. Primitives live in `components/ui/`. Feature screens in `components/composed/` use them. If a primitive lacks a variant, add it to `ui/`.
- Fonts today: Inter for text, IBM Plex Mono for data. Keep them unless the team agrees to change them. Section 2 explains how to choose, it is not an instruction to swap fonts.
- Do not add shadcn, Magic UI, Aceternity or any other library to the app on your own. Borrow ideas from them, then build with `ui/` primitives. A new dependency needs a PR that says why.
- Follow the written guideline in `introlee-docs` `docs/design/`. If it and this file disagree, flag it instead of choosing one.
- A theme change is a token change first: edit `tokens.css`, check every screen in the white theme, then touch components only where a token cannot do the job.
- One change per PR, small enough to review. Never delete or rewrite a teammate's component to restyle it. Add a variant or token instead.

## 1. Core foundations (non-negotiable)

### Visual hierarchy

- Control first, second and third attention with size, weight, colour, contrast, spacing and position.
- One primary action per view. Everything else is secondary or tertiary.
- Strong hierarchy means faster scanning and lower cognitive load.

### Spacing, layout and consistency

- Use a consistent spacing scale: 4, 8, 16, 24, 32, 48 px (8pt system).
- Group related content with spacing before adding dividers.
- Concentric border radius: inner radius = outer radius minus padding.
- Align optically. Nudge icons and buttons when the geometric centre looks wrong.
- Use design tokens for colour, type, spacing, radius and shadow. Consistency beats creativity.
- One accent colour per view, neutrals elsewhere. Brand colour is for links and primary actions.

### Restraint

- Occam's Razor: remove until the experience breaks.
- Ask of every element: does it belong, and is there a more direct way?
- Avoid glow, needless gradients and pure decoration.
- Empty states get one clear action and a short explanation.

### States and accessibility

- Design every state: loading, empty, error, success, hover, focus, active, disabled.
- Skeletons match the real content.
- Touch targets are at least 44 x 44 px.
- Visible `:focus-visible` rings.
- Enough contrast, especially for muted text.
- Never rely on colour alone.
- Respect `prefers-reduced-motion`.
- Gate hover styles with `@media (hover: hover) and (pointer: fine)`.

## 2. Context-aware typography

Choose fonts for the product and its personality. Do not use one font for everything.

**SaaS, product, developer tools, dashboards**

- Geist or Inter. They are modern, readable and have tabular numbers.
- Pairings: Geist with Geist Mono, Inter with Inter, Geist with Instrument Serif for a little editorial contrast.
- Use `tabular-nums` for figures, `text-wrap: balance` on headings, `text-pretty` on body text.
- Line length 60 to 75 characters. Line height about 1.1 for headings and 1.5 for body.

**Luxury, premium, fashion, beauty, hospitality, editorial**

- High-contrast display serif for headlines only, at 28 to 36 px or larger.
- Free options: Playfair Display (classic), Cormorant Garamond (delicate), Fraunces (soft, characterful), Instrument Serif (modern), Bodoni Moda or Cinzel (stronger luxury).
- Pair with a clean sans for body and UI.
- Never use a high-contrast serif for small UI text or buttons.

**Other contexts**

- Friendly consumer or wellness: rounded or soft geometric sans (Plus Jakarta Sans, Nunito Sans).
- Technical and data-heavy: Geist, Inter or IBM Plex.
- Editorial and content-heavy: serif headlines with a strong sans body.
- Test at real sizes. Prefer variable fonts and proper OpenType features.

**Implementation**

- Prefer system or self-hosted fonts for speed (IntroLee loads fonts through `next/font`).
- Use `font-feature-settings` or font variation where useful.
- Sentence case for UI labels.

## 3. Design engineering polish

### Animation framework

1. Should it animate at all?
   - Used with the keyboard, or 100+ times a day: never.
   - Frequent: keep it minimal.
   - Occasional (modals, toasts): standard.
   - Rare: delight is fine.
2. Give it a purpose: spatial consistency, feedback, state change, or avoiding a jarring jump.
3. Easing: ease-out for enter and exit, preferably `cubic-bezier(0.23, 1, 0.32, 1)`. Never ease-in on UI.
4. Duration under about 300 ms: button 100 to 160 ms, tooltip 125 to 200 ms, dropdown 150 to 250 ms, modal 200 to 500 ms.

### Practical rules

- Button press: `scale(0.97)` or `0.96` on `:active`.
- Never start from `scale(0)`. Start from `scale(0.95)` with `opacity: 0`.
- Popovers grow from their trigger. Modals stay centred.
- Later tooltips in a row skip the delay.
- Prefer interruptible CSS transitions to keyframes for dynamic UI.
- Animate only `transform` and `opacity`.
- Stagger lists by 30 to 80 ms. Heroes on first load can use about 100 ms.
- Prefer solid modal backdrops to full-screen blur.
- Exit animations are short with a small `translateY`.

### Other details

- Thin, neutral outlines on images.
- Shadows for depth, borders for structure.
- About 12 px between bordered controls.
- Outline icons by default, filled for the active state. Match stroke weight to the text.
- Confirm destructive actions.

### Loading states — use `PipelineLoader`

Any screen that runs backend work people can feel the length of (research, people search, outreach send, batch jobs) uses `components/ui/PipelineLoader`. One component, three variants:

- `variant="list"` fills a section with the live steps, open.
- `variant="strip"` is a band above results that are already on screen, with its steps folded.
- `variant="inline"` is a one-line status under a card header.

`LiveSteps`, `WhatWeDo` and `SearchStrip` (a running customer search) are thin wrappers around it. Use `PipelineSteps` alone where the page already has its own heading and progress.

Rules:

- Every step label is a short sentence in the product's own voice, written for the person, not the service. "Looking for people who care about soil." is right; "Running vector search on candidates table" is wrong.
- Never ship a bare "Working on it." If the backend returns `plan.steps`, pass them through `toLoaderSteps` from `lib/data/pipeline-loader.ts`; otherwise write one step by hand.
- Each row shows one of four states: pending (empty circle), running (spinner), done (blue tick), failed (red cross). The map from server strings lives in `loaderState`; new server states go in the `STATE_MAP` there, nowhere else.
- Pass `startedAt` when the server gives it, for a running clock, and `working` when the job can be between two steps. The count, the clock and Show steps come with the component.
- Put the way to stop the job in `action`.
- Show a short tagline above the list only when it adds something ("New jobs appear in the list as they are found.") — never when the list already reads clearly on its own.
- No bespoke new loader component. If `PipelineLoader` cannot express a screen's need, add a variant to it instead.

## 4. Stack and libraries (reference)

Foundation: React, Next.js, TypeScript, Tailwind CSS. The playbook's default for interactive primitives is shadcn/ui (https://ui.shadcn.com) because you own the code. In IntroLee, `components/ui/` plays that role.

Ideas and blocks worth studying, not installing by default:

- Magic UI (https://magicui.design), animated components, MIT.
- Aceternity UI (https://ui.aceternity.com), landing page blocks and effects.
- 21st.dev (https://21st.dev), open-source shadcn-style registry.
- Prestige UI (https://prestigeui.com), animated blocks.
- shadcnblocks, Tent UI, daisyUI, HeroUI for more blocks or faster theming.

Usage: core interactive primitives belong in `ui/`. Marketing heroes and animated sections can borrow from Magic UI or Aceternity. Always own and adapt the code, and check the licence before copying.

Backgrounds and textures: https://grainient.supply (grainy and smooth gradients), https://www.backgrounds.supply. Use subtle grain and layered shadows for depth, not heavy flat overlays.

Icons: Lucide (default), Phosphor or Heroicons. Check what the repo already uses before adding a set.

## 5. Landing page copy

Structure:

1. Hero: outcome-first headline of 12 words or fewer, a clear subhead, one primary CTA.
2. Problem.
3. Solution and benefits (not features).
4. How it works in 3 steps.
5. Social proof: real numbers and real quotes only.
6. Pricing or offer, if relevant.
7. FAQ covering the top objections.
8. Final CTA.
9. Footer.

Rules:

- One conversion goal and one primary CTA, repeated 2 or 3 times.
- Above the fold must answer: what is this, who is it for, what do I do next?
- Specific beats clever. Lead with the benefit, in the customer's words.
- No hype adjectives, no jargon.
- CTA examples: "Start free trial", "Book a demo", "Get access".

## 6. Resources

Catalogs: https://www.ui-skills.com, https://emilkowal.ski, https://github.com/ibelick/ui-skills.

Directories: https://designeer.xyz, https://desengs.com, https://www.designeng.tools, https://curations.supply, https://www.inspora.design, https://saaspo.com, https://www.landing.love, https://websitevice.com, https://mobbin.com, https://devault.design.

Inspiration: https://theinternetdesigns.com, https://threeui.com, https://shaders.paper.design, https://screensdesign.com.

Type: Google Fonts, Fontshare, Typewolf.

Principles: Laws of UX (https://lawsofux.com), Nielsen's 10 heuristics, component.gallery, Refactoring UI.

## How to work

1. Name the product type and audience first.
2. Settle the spacing scale, type scale and tokens before styling anything.
3. Build from `components/ui/` primitives. Add a variant there when one is missing.
4. Run every animation through the four questions in section 3.
5. Enforce consistency and restraint. Prefer removal to addition.
6. For landing pages, use the structure and copy rules in section 5.
7. Design every state and meet the accessibility rules in section 1.
8. When unsure, look at how Linear, Vercel, Stripe or Apple handle it instead of inventing.
9. Before opening a PR, check keyboard focus and reduced motion, then run the CI steps listed in `CLAUDE.md`.
