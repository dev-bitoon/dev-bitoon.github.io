# Portfolio project rules

Apply these rules by default to every portfolio website. Build a complete page with relevant sections below the hero unless the user explicitly asks for a single screen. The first-screen requirement applies to the offer and primary action, not the entire page.

## Correctness

- Do not make careless mistakes. Understand the request and inspect the relevant existing code before editing. Preserve working behavior outside the requested scope, avoid unsupported assumptions, and verify the affected result using the smallest meaningful check. Correct any discovered mistakes promptly and report material issues honestly. Never claim certainty or successful checks without evidence.

Apply these rules when building or updating business websites and landing pages for this portfolio. Follow the user's specific instructions for each task.

- Make the offer and the next action clear within seconds, without requiring the visitor to scroll. Keep the main call to action visible on the first screen on mobile and desktop.
- Give each page one conversion goal and one primary action. Avoid menus, competing calls to action, and distractions on landing pages. Repeated buttons may support the same action.
- Design mobile first. Use large tap targets, readable text, and layouts that never scroll sideways.
- Use a clear hierarchy of headline, benefit, proof, and button, with plenty of whitespace.
- Keep the interface clean. Remove repeated labels, decorative clutter, and competing actions.
- For portfolio concepts, omit locations when unnecessary. When a location is useful, invent a fictional place instead of using a known city, landmark, or real address unless the user explicitly supplies one to use.
- Place relevant testimonials, numbers, and guarantees near the primary button when genuine, approved material is available. Never invent customer quotes, results, credentials, statistics, or guarantees. For fictional portfolio concepts, do not present invented proof as real.
- Keep forms short and collect only what is needed for the action. Use button text that explains what happens next, such as “Get my free guide”.
- Keep loading fast. Use compressed, responsive images and avoid unnecessary scripts. Lazy-load images below the first screen.
- Check stock photos for real brand names, logos and labels. Crop or paint them out, or choose another photo.
- Make pages accessible with good contrast, real selectable text, semantic elements, visible keyboard focus, and keyboard-operable controls. Label form fields and explain validation errors clearly.
- Match the page's message, offer, and visual identity to the ad or source that brought the visitor in when that material is supplied. Each step must clearly confirm what happened and explain the next step.
- Write plain copy with short sentences and concrete benefits ahead of features.
- Make the headline a strong message that hooks the viewer.

## Page structure and visual style

These principles come from studying the [reference gallery](https://portfolio.brewedops.cloud/projects). Apply them with original work. Never copy its designs, text or images. The rules above win if anything conflicts.

- When given a design reference, match its visual style only. Use a different service within the same industry, with original copy, sections and artwork.
- Tell a fuller story on websites and sales pages. A useful order is hero, key facts or proof, problem or story, offer, process, proof, common questions, closing call to action and footer. Leave out any section without real content. Keep short funnel steps, such as checkout and booking, short.
- Keep footers simple and compact. Use a small logo or business name, short page links, and a line of small print such as copyright or required credits. Sites with more content may add a short description and a few link columns, with a thin divider above the small print. Never use an oversized brand name in the footer. Line the footer up with the page content.
- Fill the first screen with one large headline, one or two lines of text and the main button. Prefer a strong full-screen photograph when one suits the business. Keep the text over it easy to read.
- Give each section one idea and about one desktop screen of space. Do not use the same layout for two sections in a row.
- Create rhythm with section backgrounds. Mix light and dark sections, with one bold band in the accent color.
- Choose fonts, button shape and colors to suit the trade, with one button shape across the site. Build every palette with Color Intelligence (`color-intelligence`): start from an anchor colour in the brand, product or main photograph, choose a harmony, give each colour a role and placement, and check every pair with calculated contrast. Palettes do not have to be neutral or muted; let the skill and the trade decide how much colour the site carries.
- Set main headlines at roughly 54 to 148px on desktop and body text at 16 to 19px. Scale headlines down on phones so words never break and header buttons are never cut off.
- Highlight at most one word or phrase in the main headline, using color, italics or an outline.
- Write headings that make a point, such as “Pay nothing until day eight”, instead of labels such as “Our services”. Support them with specific prices, times and steps that are true or clearly presented as part of a fictional concept.

## Scroll and hover animations

- Keep the hero offer and primary action visible immediately. Apply scroll reveals to headings, cards, and content groups below the hero.
- Use IntersectionObserver with a 10% visibility threshold and a bottom root margin of -40px. Trigger each reveal once per page visit. Let it finish even when scrolling stops.
- Fade from 0 to 1 opacity while moving from translateY(24px) to translateY(0) over 700ms with cubic-bezier(0.22, 0.61, 0.36, 1). Stagger items entering together by 100ms, restarting the sequence for each row.
- For project cards with moving previews, animate the preview inside the card on hover or keyboard focus. Keep the card and its controls stationary. Make all actions available on touch screens without hover.
- Preserve native scrolling. Keep animations lightweight and avoid effects that interfere with reading or tapping. Show content immediately without motion when prefers-reduced-motion is enabled or JavaScript is unavailable.

## Building from a reference

- Study the reference's palette, type, shapes, imagery and section layouts before designing. Build original work in that style.
- Build the palette from the reference's colours with Color Intelligence. Use its exact original colours only when the user asks.
- When the reference relies on characters or illustrations, draw original ones in the same style. Never copy them.
- Check headline text against hero art at wide and short screens as well, such as 1920×1080, 1800×850 and 2560×1440, not only 1440 and 390. Cap headline sizes by the container width so they never wrap onto an extra line and run into the art.
- Keep the header logo, main button and menu on one row at 390px wide.
- After a build, propose any useful lesson. Only after the user explicitly approves saving it, update the shared vault note `05 Lessons Learned\Website lessons.md` with the site, date, issue and fix. Ask separately before adopting a lesson as a general rule unless that change is already approved.

## Required design skills

- Use JavaScript for new code by default, including JSX for React components. Preserve existing TypeScript files when making focused edits. Do not convert the codebase or add TypeScript unless the user requests it or a technical requirement makes it necessary.

- Use `ponytail` at its default full level for coding tasks. Make the smallest complete change, reuse existing code, avoid unnecessary dependencies and abstractions, and keep replies concise. Apply the proportionate checking rules below.
- Use Impeccable, Design Taste Frontend, and UI/UX Pro Max for website and interface design work. Their installed skill names are `impeccable`, `design-taste-frontend`, and `ui-ux-pro-max`.
- Use Color Intelligence (`color-intelligence`) when choosing or reviewing a palette. Give each colour a role and placement, and report contrast only from calculated ratios.
- Combine their relevant guidance into one coherent design. Read only the references needed for the current task and reuse guidance already read in the session.
- Use Design Loop only when the user requests it. For small edits, use the focused checks below. For a requested loop, report after one round unless the user has already specified a different review budget. Never imply that a review passed when it did not.
- The user's brief and these project rules take precedence over conflicting skill defaults. Using these skills does not require running three separate audits or repeating their checking workflows.

## Keep checking proportionate

- Avoid unnecessary checks, repeated file reads, broad searches, and verbose tool output. Conserve the user's tokens and time.
- For documentation or rule edits, make the requested edit without running application builds, browser checks, or design audits.
- For small visual or copy edits, inspect the affected area and use only the smallest useful verification. Do not run a full build, performance audit, screenshot sweep, or multi-round skill gate by default.
- For new pages or functional changes, check the affected behavior and relevant desktop and mobile layout once. Include keyboard and reduced-motion checks when those behaviors change.
- Reuse successful results. Repeat a check only when a later change affects its result, a failure needs confirmation after a fix, or an unresolved issue warrants it.
- Run broader checks when the change requires them or the user asks. Skill checklists and automated gates are not blanket requirements. This is the user's explicit override of redundant skill checking workflows.
- Report verification briefly and accurately. Do not claim checks that were not run.
