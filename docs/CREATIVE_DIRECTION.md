# ButaSoft: creative direction

## Discovery

**Audience.** Founders and product owners commissioning a first serious product; operations and IT leads at established companies replacing or connecting systems; international partners checking whether a Baku team is credible.

**What they need to decide.** Can this team handle complexity? Will the result be maintainable once the project ends? Is it easy to start a conversation?

**Positioning.** ButaSoft builds complex software from small, verifiable parts.

**Differentiator we can state without inventing facts.** A way of working: small modules, visible progress, full handover. The site makes no claim about client numbers, years, awards or certifications.

## Three concepts considered

| Concept | Idea | Memorable | Original | Premium | Motion | Feasible | International |
|---|---|---|---|---|---|---|---|
| **İlmə (the knot)** | A carpet is a grid of single knots: a pixel image older than screens. Software is built the same way. | 5 | 5 | 5 | 5 | 4 | 5 |
| Alov (flame) | The buta as fire, the Land of Fire | 4 | 2 | 3 | 4 | 3 | 3 |
| Toxum (seed) | The buta as a seed that grows into a system | 3 | 2 | 4 | 4 | 4 | 4 |

**Chosen: İlmə.** "İlmə-ilmə" (knot by knot) is already how Azerbaijani describes patient, exact work. Turkish has the same idiom, *ilmek ilmek*, and the Russian *узел* means both knot and network node. The idea survives translation, which the flame does not.

## Mark

Built on an 8 × 12 unit grid from quarter-arcs of radius 4 and one square turned 45°.

- The silhouette is a buta, reduced to one concave and three convex quarter-arcs.
- It is also a lowercase **b**.
- The square in the bowl is a single knot.
- The tip is the only coloured part: the point where the next module attaches.

Files: `client/public/brand/`: `symbol.svg`, `symbol-mono.svg`, `logo-primary.svg` (horizontal), `logo-secondary.svg` (stacked), `app-icon.svg`. Clear space is one bowl radius (4 units). Minimum size is 16 px high.

## Çeşni tiles

*Çeşni* is the gridded cartoon a weaver works from. Cutting the mark along its grid gives a small alphabet: full square, quarter disc, concave quarter, knot. Every illustration, project cover and service glyph is composed from those tiles, so there is no stock imagery and no icon-pack decoration. Lucide icons are used only for interface controls.

## Product drawings

Sample projects have no real screenshots, so each one shows a drawn interface (`client/src/components/ProductMock.tsx`): freight tracking, clinic bookings, B2B orders, document approval. They are HTML, follow the theme and the language, and are chosen per project in the admin panel. An uploaded cover always replaces the drawing.

## Page rhythm

The home page alternates dense and quiet sections: the weave with the technology in its layers, service tiles, large project drawings, the five-stage timeline, articles, closing. No section repeats the layout of the one before it.

## Social logo kit

`npm run brand` renders `brand/` from the vector mark: profile pictures with a background, transparent logos for placing over posts, post overlays and cover images. Usage rules are in `brand/README.md`.

## Colour

| Token | Value | Job |
|---|---|---|
| Ink | `#0B0C14` | Default ground |
| Bone | `#EFE9DD` | Text on ink; ground of the light theme |
| Qırmız | `#FF4B3E` | Action, and "the active part". Nothing else |
| İndiqo `#3D4FD8`, Zəfəran `#F0B23C`, Nanə `#5FB79A` | | Dyes: tile illustrations and admin status only |

Gradients are not used. Nothing glows.

## Type

Geologica for display, Geist for text. Candidates were tested with `ə Ə ğ ı ş ç ö ü` and Cyrillic. Golos Text was rejected because it has no native `ə`; Manrope because its `Ə` breaks the texture of a line; Sora because it has no Cyrillic.

## Motion

- One signature: knots weave into the mark row by row, then, as the visitor scrolls, the weave tilts and separates into the five layers of a software system.
- One easing for entrances, `cubic-bezier(.2,.7,.1,1)`; durations 160 / 320 / 700 ms.
- Movement follows construction: things are laid row by row, never bounced.
- The canvas draws only while something changes. With `prefers-reduced-motion`, the finished state is drawn once and nothing moves.
- No scroll hijacking and no custom cursor replacing the system one.

## Decisions made where brand facts were missing

- No email, phone, address or social links were supplied. They are empty in Settings, hidden on the site, and listed on the admin dashboard as launch tasks.
- Projects are demonstration concepts, labelled as such on every card and page.
- Testimonials and team sections do not render until real entries are published.
- Engagement principles ("Why ButaSoft") are written as commitments to confirm, and are editable under Translations.
