# Jampo Style / consultation preview

Review branch `jampo-studio-final-20261230`, parent `ca13473bdca87e05ed39a5f2902d6cf590254195`.

- Open #brief from the header or mobile menu. The calculator rates provide base estimates only. The selected concept supplies a visual reference. The wizard applies the dimensions, door and storage choices, light and handles to a new sketch. A kitchen starts straight because total length does not define individual walls.
- The measurement shortcut in either studio uses the current calculator dimensions. Save stores structured answers and checklist flags on this device. Reset clears both categories. The editable enquiry is separate. Only the customer can open the WhatsApp link.
- The room dialog validates still PNG, JPEG and WebP files up to 12 MiB, 24 million pixels and 8192 pixels per edge. A supported header must fit the first MiB. The longest preview edge is 1440 px. An 80 by 80 sample of the original room background is binned into distinct tones. Weighted RGB distance to the existing illustrative swatches is approximate.
- Run `node consult-qa.cjs` and all prior QA scripts with playwright-core and Chrome. PREVIEW may point at the branch deployment with a trailing slash. QA_DIR should be outside the site. Tests intercept window.open. Check deployed file bytes, headers and noindex separately.

---

# Jampo Style / cinema preview

Branch `jampo-studio-cinema-20261230` from `1596151840a3c2a79bb4f0463fbdda43f5033bfe`. This is a review branch only.

- The five stages at `#assembly` project 60 cm kitchen modules and their hinged doors onto Canvas 2D. The sequence follows native scrolling. Reduced motion and short screens use the stage buttons. The existing Three.js studios load independently.
- At `#showroom`, compare the same room empty and furnished. Three palettes refer to existing catalogue images. The two package descriptions come from the calculator. Luxury is a visual mood. Material effects, lighting and handles are illustrative.
- The 21 kitchen and 17 wardrobe cards link to approximate presets. For example, `?idea=kitchen-cappuccino-gloss&lang=ky#calculator`. Names are resolved against the local catalogue, with an allowlist of control values. Kitchen islands and dressing rooms use the closest supported cabinet layout. No new photographs or rate data.
- Run `node cinema-qa.cjs` alongside `qa.cjs` and each existing `*-qa.cjs` from the site root using Chrome and playwright-core. The new suite covers 320, 390 and 1440 px, RU/KY/EN, screen rotation, reduced motion, a WebGL-disabled browser, native keyboard/touch input, changing assembly frames and room finishes, direct links, preset field validity and initial image loading. Optional PREVIEW URLs must end with a slash. The scripts write captures outside the site.
- Mobile checks are browser emulation. Validate deployed content against Git blobs and verify the security headers and preview noindex separately.

---

# Jampo Style / independent cabinet finishes

Review branch jampo-studio-20261230, base dca3a0373ac4437b3eb7233b75bc5f3bc2aa415f. Re-run node finishes-qa.cjs in addition to the five scripts below. The PREVIEW variable accepts an HTTPS preview URL ending in a slash. Outputs default to the checkout parent, outside the static site.

- Change fronts, exterior, interior, plinth and worktop separately. The matching option follows its parent, explicit selections stay fixed. Doors and drawers retain their positions when colours change. Six board tones and three illustrative colour combinations are provided. Reset restores the default finish controls without changing dimensions. Cabinet shell, shelves, drawer boxes and exposed edge strips are separate from handles, tracks, utensils and textiles.
- Chrome checks exercise both cabinets closed and open, snapshots of contrasting finishes, mobile taps at 390 and 320, desktop at 1440, presets, comparison, project links, both WhatsApp drafts and one-page PDFs. Existing saved plans without layer fields default to linked finishes. The price of a custom finish needs confirmation. Base rates and exchange rate remain unchanged.
- Standard animation uses finite reveals, small stagger intervals and a brief material fade. Reduced-motion users get immediate state changes. Static fallback images are examples and cannot show custom 3D geometry. Manual room placement remains illustrative. Screens are emulated, no physical handset or production changes.
- Local Chrome 159 sample LCP/load ms: 1440 1448/331, 390 308/257, 320 no WebGL 280/256. Unthrottled single observations, not field estimates.

---
# Jampo Style / virtual studio

Review branch jampo-studio-20261230, based on production 299bb6be9d41949d47ff0b9c8e59219a2bc6847e. Prior QA entries below describe earlier releases.

## Materials
- [EGGER U665 ST9 Stone Green (matte)](https://www.egger.com/en/furniture-interior-design/decors/U665_9?country=GB)
- [EGGER U702 ST9 Cashmere Grey (matte)](https://www.egger.com/en/furniture-interior-design/decors/U702_9?country=GB)
- [Kronospan K003 Gold Craft Oak (oak)](https://www.kronospan.com/en_ME/decors/view/kronodesign/standard/K003/)
- [Kronospan K004 Tobacco Craft Oak (walnut)](https://www.kronospan.com/en_US/decors/view/kronodesign/standard/K004/)
- [REHAU 1917L Cappuccino (gloss)](https://interior.rehau.com/en-en/surface-select/rauvisio-brilliant/cappuccino)
- [REHAU 1918L Cappuccino (matte)](https://interior.rehau.com/en-en/surface-select/rauvisio-brilliant/cappuccino)

Manufacturer pages are outbound links only. Samples and shader colours are illustrative approximations. No swatch files, trackers or account integrations added. No claims about availability, compatibility or regional prices. Branded finishes and nonstandard module options use an individual quote. Named ranges are illustrative selections, not a stock feed.

## Checks

Run node atelier-qa.cjs from the checkout with the same dependencies as below. Use PREVIEW with the HTTPS URL including the trailing slash for deployed checks. Also run qa.cjs, parts-qa.cjs, lab-qa.cjs, project-qa.cjs. The studio test uses a local existing example image as a test input. It checks actual changes to both canvases, module configurations, hardware, a six-entry palette, favourite persistence, comparison, removal, link restoration, WhatsApp drafts, PDF output, file type rejection, local overlay movement and reset. No WhatsApp submission. Desktop and mobile emulation include 1440, 390, 320, reduced motion and no WebGL.

- Only whitelisted parameters are used to reconstruct saved configurations and prices. No names, phone numbers or uploaded photos in the plan store. Favourites are per browser and origin. Preview favourites do not transfer to production. Up to six saved variants. A device blocking storage can compare in memory.
- Room preview uses the current WebGL rendering with local manual placement, tilt, brightness and scale. Without WebGL the overlay is a simple front elevation. Images never enter project links or PDF. There is no camera calibration, automatic wall detection, occlusion, measurement or AR. Use a physical material sample and site measurements before ordering.
- The brief decorative transitions use opacity and transforms. The frame probe measures requestAnimationFrame scheduling in Chromium for a small transform, not real-device 3D frame rate. Real iOS/Android browsers and hardware GPU performance are unverified. Native print controls vary by platform.

---

# Jampo Style / kitchen assembly and gallery

Test branch jampo-redesign-20261229. Base 8aca03c085c4e5539d9d138fc7d993a70d708fcf passed project-qa on https://175fae84.jampo-style.pages.dev/ before this layer was added. No production changes.

## Verification

Run node lab-qa.cjs with the same setup as the checks below. Chrome 159, 1440 × 960 with normal motion and touch emulation at 390 × 844 and 320 × 740 with reduced motion. The test checks real canvas images at rest, in the exploded view, at dusk and on reassembly with a door open. It exercises the range by keyboard, day/night, layout changes, finish samples, link settings, gallery swipe, detail zoom, buttons, keyboard and focus return. Static fallback remains available with WebGL off. The exploded view is a visual demonstration, not an assembly plan. The slider and time of day affect presentation only. Day/night is shareable, temporary disassembly and current door positions are not saved in the link.

Unthrottled localhost observations during Chrome regression tests (LCP/load ms): 1440 1132/404, 390 240/189, 320 no WebGL 164/150. Single runs, no field data. Test files and render helpers are development utilities, not loaded by the site. Existing pricing, WhatsApp drafts and exclusions remain in effect. Gallery examples are credited, no claims of customer installations.

---

# Jampo Style / project sharing and finish studio

Review branch jampo-redesign-20261229 from 256a459df066b188c47222d6481a353757144a8a. Production and Search Console unchanged.

## Local browser checks
Chrome 159 on Windows. Single cold localhost samples before interaction with the same CSP as Pages, no throttling. LCP/load in milliseconds: 1440 × 960 1608/463, 390 × 844 276/269, 320 × 740 reduced motion + no WebGL 356/415. Mobile emulation, not physical phones. The calculator and parts regression scenarios below were repeated for this review.

Run node project-qa.cjs in addition to the two regression scripts below. PREVIEW=https://<deployment>.jampo-style.pages.dev/ switches the test target and checks noindex on the preview. The main page and six translated guide paths are checked for English, Kyrgyz and Russian, navigation, sitemap, production canonical URLs, structured data, layout, unexpected origins, HTTP failures and console errors. Tests exercise the comparison slider by keyboard, quick actions, valid and invalid links, disabled export, all finish selectors, WebGL pixel changes and no-WebGL image fallback. No live messages sent.

- Six one-page A4 PDFs via Chromium print, two configurations per language. Checked page count, exclusion of test form values and Cyrillic/Kyrgyz rendering. Save via the device print dialog. System print options vary by platform. The static fallback illustration is generic. Links carry validated design settings only. Custom finishes need a separate quote.
- The comparison uses two renderings of the same concept, generated with compare-build.cjs. No matching before/after images cleared for publication were available. For a real case supply two authorised, unoccupied shots of the same kitchen from the same position before and after installation.
- Analytics: no beacon found in the production HTML sampled. Private Cloudflare dashboard status not verified. No tracker, identifier, storage, form logging or CSP relaxation added. If approved later, check the Pages project Metrics / Web Analytics panel and review its required beacon origins before enabling. Compare aggregated page views by guide path and referrer where available. [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/faq/) has no custom events. Views cannot establish model selections, WhatsApp clicks, sent messages or lead attribution. No event backend assumed.

---

## Previous interactive studio review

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
