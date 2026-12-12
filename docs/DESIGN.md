# Permanent UI/UX, Motion & Creative Design Instructions

Source of truth for creative frontend work on FutureFlip PWA. Also enforced via `.cursor/rules/`.

## 1. Core Design Directive

This is a premium entertainment-first platform, not a conventional corporate website or generic SaaS application.

Every interface must feel immersive, culturally relevant, visually expressive, interactive, contemporary and intentionally designed for music, hip-hop, rap competitions, streaming, artists, fans and digital entertainment.

Avoid generic AI-generated interfaces, repetitive card grids, excessive whitespace, monotonous layouts and conventional template-based designs.

Think like an award-winning creative frontend developer, motion designer and entertainment product designer.

**Homepage discipline:** One job per section. Do not duplicate deep profile content that belongs on `/about` or `/about/mamud-jalloh`. Home may tease with a short line and a CTA into the full page. Never a full CEO biography card on home.

**First-visit hero:** A new visitor must instantly understand what FutureFlip is and what to do next. Hero budget: brand, one headline, one short supporting sentence, one clear CTA group, one dominant image. Primary CTA = discover (shows / watch). Secondary = next intent (vote or masterclass). Do not put two equal competing gold buttons.

**Standard hero layout:** Public heroes use `SplitHero` (plum depth, title + copy left, unframed visual right, soft gradient handoff into the next band). No descriptive eyebrows on heroes. Show hubs (Rap Rampage) use in-page tabs under one hero (auth-style: `#41054b` track, active white with plum text, sliding indicator). Do not open show sections as separate landing pages.

**No descriptive headings:** No eyebrow spam, no "Behind FutureFlip", "What we do", "Our impact" style labels above sections unless the PRD requires that exact phrase as the section title. Section titles should be the content itself, not a meta label.

**No em dashes:** Never use the long em dash character (`—`) or en dash (`–`) in UI copy. Use a period, comma, colon, or a short hyphen with spaces only when a range needs it.

**Section rhythm:** Every section needs breathing space, a clear composition, and a different layout pattern from the one above it. Not a vertical list of same-shaped blocks. Alternate full-bleed, rail, timeline, bento, sticky storytelling, and tight editorial bands. Generous padding between sections (typically `py-16` to `py-24`+), not cramped stacked cards.

**Feature depth:** Prefer specialised components (timelines, versus cards, rails, marquees, vote meters, curriculum strips) inside containers. Do not flatten every feature into the same three equal cards.

**Contact:** Address confirmed by client direction as Blackhall Road, Freetown, Sierra Leone. Phone +232 79 04 51 09. Emails: support@futureflipmultimedia.com and info@futureflipmultimedia.com. Include map embed for that place.

**Public title scale:** Use `src/lib/typography.ts`. Page titles: medium weight (`font-medium` / CSS 500), about `text-4xl` to `lg:text-6xl`. Section titles one step smaller. Global `h1`–`h4` are weight 500. Do not use heavy bold/black display titles or one-off sizes like `md:text-8xl`.

## 2. Motion and Animation System

Use Framer Motion / Motion for React as the primary animation engine.

Reusable motion patterns:

- Staggered entrance animations
- Scroll-triggered reveals
- Scroll-linked animations
- Animated vertical and horizontal timelines
- Progressive timeline connectors
- Shared layout transitions
- Animated tab indicators
- Page and route transitions
- Spring-based interactions
- Animated counters and statistics
- Text reveal animations
- Masked typography reveals
- Parallax scrolling
- Image reveal transitions
- Magnetic buttons
- Gesture-driven interactions
- Swipeable cards
- Drag-to-scroll carousels
- Animated accordions
- Expanding and collapsing cards
- Animated bottom sheets
- Morphing interface elements
- Smooth progress indicators
- Animated SVG paths
- Circular progress rings
- Marquee animations
- Floating decorative elements
- Animated leaderboard position changes
- Smooth list reordering
- Layout-aware animations
- Micro-interactions for likes, votes, follows and bookmarks
- Skeleton-to-content transitions
- Full-screen immersive content transitions

Use `AnimatePresence`, motion components, variants, `layout`, `layoutId`, `useScroll`, `useTransform`, `useSpring` and `useInView` where appropriate.

Animations communicate hierarchy, state, progression and interaction. Never animate everything merely because animation is available. Respect `prefers-reduced-motion`.

Implementation lives in `src/components/motion/` and `src/lib/motion.ts`.

## 3. Permanent Creative Component Arsenal

Maintain reusable, configurable, responsive versions. Select intelligently — do not force every component onto every page.

### Editorial and discovery

Bento grids, asymmetrical editorial grids, cinematic heroes, full-bleed banners, featured artist showcases, horizontal content rails, layered/overlapping cards, stacked collections, spotlight cards, interactive galleries, expandable editorial sections, sticky storytelling, scroll-driven storytelling, masonry, infinite feeds, trending tickers, animated marquees, release countdowns, dynamic category nav, interactive filters.

### Competition and Rap Rampage

Animated competition timelines, tournament brackets, versus battle cards, head-to-head comparisons, contestant intro sequences, round progression, animated leaderboards, live voting UI, vote percentage bars, audience reaction meters, countdown timers, elimination indicators, winner reveals, podium displays, champion spotlights, judge profiles, score breakdowns, status badges, battle schedules, live activity feeds, awards, shareable winner cards.

### Music and streaming

Mini / full music player, waveforms, audio-reactive visualisers (real vs decorative — never fake live stats), equaliser animations, playback progress, album carousels, vinyl treatments, discography timelines, playlists, now-playing, live-stream status, queues, streaming link groups with **authentic brand icons**, release cards, track previews, artist stats, trending ranks, lyrics only when licensed, collaborations, recently played, discovery.

### Interactive application

Segmented controls, FABs, contextual menus, command palettes, mobile bottom nav, expandable search, swipe-to-dismiss, bottom sheets, tooltips, toasts, success/error states, notification centres, filter chips, status indicators, drawers, immersive modals, sticky headers, pull-to-refresh, progressive loading, designed empty states, offline experiences.

## 4. Advanced Graphic Design Language

Cinematic lighting, ambient glows, mesh/aurora gradients, radial spotlights, subtle grain/noise, halftone, editorial + oversized + outline + layered + kinetic type, duotone photography, silhouettes, gradient overlays, masked imagery, creative crops, restrained glassmorphism, translucent surfaces, iridescent/metallic accents, subtle neon, urban textures, geometric shapes, waveform patterns, depth layering, custom SVG, asymmetrical compositions, immersive backgrounds, artwork-derived accents.

Use treatments intentionally. Avoid excessive neon, indiscriminate gradients, unnecessary glass and clutter.

**Owner design direction (Dec 2026):** Public chrome follows Premier League (`premierleague.com`) as the visual reference: deep plum background (`#1e0021` / `#37003c`), geometric sans (Outfit standing in for PremierLeague/Radikal), pill Join CTA with multi-colour gradient rim, Sign in as text link, rounded media containers, and Sign in / Join auth shell with white primary pill buttons. Original PRD navy may still appear in video/stage areas (`--navy`) and dashboards, but public pages default to plum.

Tokens: `--night` `#1e0021`, `--pl-purple` `#37003c`, `--studio`, `--stage`, `--paper`, `--muted`, `--mic-gold`, `--dance-violet`, `--on-air`, `--navy`. Join gradient via `--join-gradient`. Red = live only.

## 5. Typography and Visual Hierarchy

Primary system (PRD): Big Shoulders (display) + Figtree (UI/body). Do not swap typefaces per section.

Oversized display for competition announcements, featured artists, event titles. Fluid responsive type, intentional line heights, clear hierarchy. Sentence case. No all-caps labels above headings.

## 6. Authentic Icons and Brand Assets

Never use generic substitutes, emojis, text abbreviations or AI approximations for established brands.

Platforms: YouTube, YouTube Music, Audiomack, Spotify, Apple Music, SoundCloud, Boomplay, Deezer, TIDAL, Amazon Music, Shazam, TikTok, Instagram, Facebook, X, WhatsApp, Telegram, Discord, Twitch.

Asset order: official kits → Simple Icons → Iconify → Font Awesome Brands → React Icons.

UI icons: Lucide (primary). Keep one consistent UI icon family. SVG only; import what is needed.

Brand SVGs live in `src/components/icons/brands/`.

## 7. Creative References

Motion, Aceternity UI, Magic UI, React Bits, Motion Primitives, shadcn/ui, 21st.dev, Codrops, Awwwards, SVG Backgrounds, Haikei — references, not mandatory deps. Verify licence, a11y, performance. Adapt to our tokens.

## 8. Native Application Feel and PWA

Mobile-first; feel installed, not a squeezed website. Native nav, 44px+ touch targets, safe areas, bottom tabs, gestures, seamless transitions, offline fallback, install prompt, media sessions where supported. Keyboard + visible focus.

## 9. Animation Performance and Accessibility

Prefer transform/opacity. Lazy-load heavy media. Pause off-screen effects. Reduced-motion alternatives. No unexpected autoplay audio. Guard CLS. Target strong Core Web Vitals.

Never present simulated votes, listeners or engagement as real data. Prefer “To be announced” or empty states.

## 10. Design System Architecture

Centralise tokens, motion durations/easings/springs, breakpoints, z-index, icon maps, brand assets, graphic treatments, layout primitives.

Extract recurring patterns. Inspect existing codebase before new deps or duplicate components. Preserve business logic when redesigning.

## 11. Mandatory Design Workflow

1. Purpose and UX
2. Inspect design system
3. Clear visual focal point
4. Creative layout choice
5. Arsenal components
6. Meaningful motion
7. Authentic imagery and brand assets
8. Loading / empty / error / success states
9. Responsive, a11y, performance
10. Consistency with entertainment platform

Do not wait for explicit instructions to add appropriate motion, timelines, creative layouts or specialised components.

## 12. Permanent Creative Quality Standard

Energetic without chaotic. Premium without sterile. Expressive without cluttered. Interactive without distracting.

Balance entertainment culture, creative direction, storytelling, usability, motion, native feel, performance and brand authenticity.

Never settle for a generic design because it is easier.
