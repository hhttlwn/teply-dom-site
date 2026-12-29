# Jampo Style / interactive studio review

Base 7d09aec6d782dbf3d505aec6bf1efc9e66527c6e on jampo-redesign-20261229. Preview only. Static HTML, local Manrope incl. Cyrillic Extended, bundled Three.js 0.180.0 and generated editorial visualisation. No new external runtime origins. Original Unsplash credits, sitemap, verification, canonical, OG, JSON-LD, QR, two WhatsApp contacts and dated exchange rate retained.

## Browser QA
Chrome 159.0.8154.113 on Windows, localhost with _headers, unthrottled, new contexts. LCP from PerformanceObserver before interaction, one sample per viewport. No real-device or field performance claim.

| viewport | LCP ms | load ms | result |
| --- | ---: | ---: | --- |
| 1440 × 960 | 1696 | 512 | pass |
| 390 × 844 mobile emulation | 288 | 233 | pass |
| 320 × 740 WebGL disabled + reduced motion | 232 | 210 | pass |

- qa.cjs exercises hero illumination, rotations, drag, material and lighting changes, static fallback, both calculators, filters, presets, forms, all three languages and encoded WhatsApp links including paid design. Form opening is intercepted; no message sent. No unexpected outbound requests, HTTP failures, console errors or horizontal overflow observed. Scroll zoom measured 1 to 1.02559 at 360px.
- Sequential input and clearing with Backspace, invalid and boundary values, step buttons, dot/comma. 120 × 220 hinged = USD 198–277 and KGS 17,300–24,200; sliding = USD 317–475. Economy 12m = KGS 204,000–300,000. Acrylic 2.6m = KGS 57,200–83,200.
- parts-qa.cjs uses WebGL with reduced motion at 1440, 390 and 320. Checks canvas changes, pointer/touch selection, multiple rotations, individual keyboard operation on desktop, global controls at all sizes. Sample counts: 2 sliding panels, 6 hinged leaves, 16 straight, 16 L, 14 U kitchen parts. Captures closed/single/open views. Separate tracks allow one panel per pair to slide behind the other. Larger wardrobes use paired bays.
- All models are illustrative, not fabrication drawings. Very compact returns use a minimum illustrative layout with a visible note. Appliance placement depends on space. Unpriced configurations request a quote. The paid kitchen visualisation has no invented price, timeline or fixed deliverables.
- Run node qa.cjs and node parts-qa.cjs from the site root with Node, Chrome and playwright-core 1.56.1 installed. Optional PREVIEW must end in /. QA_DIR defaults to the checkout parent. Rebuild only if needed with esbuild 0.25.10 and three 0.180.0 using esbuild model-source.js --bundle --minify --format=esm --outfile=studio.js. Cloudflare handles _headers; GitHub Pages does not.

Design references: [Reform](https://www.reformcph.com/en/kitchens/collections/plain), [Poliform](https://www.poliform.it/en/products/senzafine-wardrobe/), [IKEA](https://www.ikea.com/es/en/planners/kitchen-planner/), [Boffi](https://www.boffi.com/en/italian-luxury-kitchens/indoor-kitchens/cove-kitchen/). No third-party reference page assets reused.
