# ClearLane Auto: frontend take-home

Three connected pages for ClearLane Auto, a fictional auto insurance comparison and referral service. Built with Next.js 16, React 19 and TypeScript, styled with CSS Modules.

**Live preview:** https://clearlane-auto-take-home.vercel.app/compare

Try it the way an ad click would arrive: [/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91](https://clearlane-auto-take-home.vercel.app/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91)

## Routes

| Page | Route |
| --- | --- |
| Campaign landing page (Task 1) | `/compare` (the bare domain `/` opens it too) |
| Homepage (Task 2) | `/home` |
| Blog article (Task 3) | `/blog/what-affects-your-car-insurance-rate` |
| Mock API | `POST /api/comparisons` |

Locally:
`http://localhost:3000/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91`

## Setup and run

Requires Node 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build: `npm run build`, then `npm start`.

Checks: `npm run lint`, `npm run typecheck`, `npm test` (unit), `npm run test:e2e` (Playwright at 1440px and 375px; add `PW_CHANNEL=chrome` to use an installed Chrome).

## Triggering the mock error

The form submits to a local mock API that waits 0.7 seconds and then answers. To see the error and retry:

- Add `mock_error=once` to the URL (first submit fails, retry succeeds) or `mock_error=always`. Example: `/compare?mock_error=once`
- Or open **Debug** in the dark bar at the top of any page and choose *Fail once* or *Always fail*.

On failure the form keeps both answers, shows an error, and the button becomes **Try again**. While a request is pending, extra clicks are ignored.

## Screenshots

In `docs/screenshots/`:

- Mobile: `mobile-campaign.png`, `mobile-home.png`, `mobile-article.png`
- Desktop: `desktop-campaign.png`, `desktop-home.png`
- Extras: ZIP error, request error and success states, and the debug panel

## Task 1: Campaign landing page

### Three changes

| Change | Friction it addresses | Expected effect |
| --- | --- | --- |
| **1. Say back what the ad promised, then ask the first question.** The headline is *"Car insurance options for drivers your age"*, with one line under it (*"Two quick questions, then see your options."*) and the age buttons straight below, in one card over a photo of the open road. | The reference leads with "Save up to $950", which answers a different question than the ad and raises "what's the catch?". Every extra element above the form is something to read before acting. | Fewer bounces and more visitors answering the first question. |
| **2. Clear, non-overlapping age ranges and a short path.** 18–24 up to 65+, with no overlap (the reference had 55–65 and 65+). One tap moves to the ZIP step; the chosen age stays visible with a Change button. Labels say "Question 1 of 2", then "Last question". | Overlapping ranges make people stop and think. Not knowing how long a form is, or fearing lost answers, causes drop-off. | More visitors finishing the ZIP step. |
| **3. Build trust honestly and make mistakes recoverable.** "What happens next" cards, a preview of what the comparison looks like, and plain reasons to trust ClearLane (independent, not an insurer, open about how it's paid). Clear ZIP errors, a retry that keeps answers, and a closing CTA that accepts the age answer. | Visitors wonder "is this legit?" and "will I get spammed?". The reference answers with customer counts and partners, which this brief rules out. Vague errors and lost answers turn small mistakes into exits. | More completed comparisons and fewer lost sessions after an error. |

### How I'd test it

- **Design:** an A/B test of the reference page against this page, 50/50, with each visitor kept on one version.
- **Primary metric:** successful comparison starts ÷ campaign page visits (`comparison_started` ÷ `landing_page_viewed`).
- **Size:** with a 20% baseline and a 10% relative lift to detect, roughly 6,500 visits per version (illustrative numbers). Run at least two full weeks.
- **Downstream quality metric:** quote requests per comparison start. If easier starts only add low-intent visitors, this falls, so the winner needs the primary metric up and this flat or better.

This is a proposal, not a measured result.

### Attribution and events

- `utm_source`, `utm_campaign` and `click_id` are read from the entry URL, kept for the session, added to every link into the comparison flow, and sent in the submission payload.
- Events go to the console, the debug panel and `window.dataLayer` (ready for Google Tag Manager): `landing_page_viewed`, `age_selected`, `zip_validation_failed`, `comparison_request_failed` and `comparison_started`.
- `comparison_started` fires only after a successful submission, never for validation errors or failed requests.
- Personal answers (age range and ZIP) are never included in analytics events. They only travel in the submission itself.

## Task 2: Homepage

### Two ideas adapted from Lemonade

1. **One question at a time.** Lemonade asks one short question per screen with big answers to tap. ClearLane asks the age range, then the ZIP code, and nothing else. It suits drivers aged 35–65 who find insurance confusing: one easy question is less effort than a long form.
2. **Explain coverage through everyday situations.** Lemonade describes coverage as things that happen ("if your car is stolen…"). The coverage explorer does the same: each example lists what it covers and what it leaves out in plain words, like "Repairs to your car after a crash". This audience needs to know whether hail damage is covered, not a definition of "comprehensive".

### Homepage vs. campaign page

| | Campaign page | Homepage |
| --- | --- | --- |
| Visitor | Clicked an ad and is ready to compare | Doesn't know ClearLane yet |
| Job | Answer two questions | Explain the service, then invite them to compare |
| Layout | No navigation, so the form is the only way forward | Full navigation, how it works, coverage explorer, guides and FAQ |
| Search | Hidden from search engines (paid traffic only) | Indexed |

The homepage hero also holds the age question, so someone exploring can start without leaving the page.

## Verification notes

- **Widths:** all three pages checked at 375px and 1440px, plus tablet widths for the header.
- **Keyboard:** the whole flow, the mobile menu (Escape closes it and returns focus), the coverage explorer (arrow keys), the FAQ accordion and the table of contents.
- **Focus, labels and errors:** visible focus on every control; the ZIP field has a real label; errors are announced and linked to the field.
- **Accessibility:** automated axe scans (WCAG 2.2 AA) on every page and form state.
- **Links:** every comparison link, on every page, carries the campaign params.
- **Images:** served through `next/image` with fixed dimensions, so nothing shifts while loading.
- **Automated tests:** unit tests for validation and attribution, and Playwright tests for the flows above at both widths.
- **Lighthouse (mobile):** 96–97 performance and 100 accessibility and best practices on every page. The photo heroes cost a few performance points, a deliberate trade for the brief's request for purposeful photography.

## AI usage

I used Claude Code (an AI coding assistant) throughout. I set the direction and made the product and design decisions: researching Lemonade, Corgi and comparison sites, simplifying the pages, choosing the photography, the copy and the trust approach. The assistant wrote much of the code and first drafts of the copy, and I reviewed every change in the browser at phone and desktop sizes.

How the output was verified:

- Automated tests, accessibility scans and Lighthouse runs
- Manual checks in the browser at 375px and 1440px, which caught real bugs (a page that jumped down after choosing an age, a header that wrapped at tablet width, a phone layout that overflowed)
- Copy checked against the brief's rules: no invented customer counts, partners, testimonials or savings, and no unsupported numbers in the article

## Time spent

About 6 hours: roughly 2.5 on the campaign page, 2 on the homepage, and 1.5 on the article, verification and this README.

## Known limitations and next steps

- The mock API stores nothing, so nothing can be reported after a submission.
- The browser Back button leaves the page rather than returning to the age step.
- No GTM container is installed (no real IDs). A template is in `docs/gtm/`, and `docs/tracking.md` explains the setup.
- Not yet tested with a screen reader, or in Safari and Firefox.
- The dark reviewer bar (page switch, Debug, guided demo) is for reviewers. Set `NEXT_PUBLIC_REVIEWER_TOOLS=off` to remove it for real traffic.

## Credits

Photos are free images from Unsplash, used under the [Unsplash License](https://unsplash.com/license): [campaign hero](https://unsplash.com/photos/rocks-near-road-7m-Dt6NwCnI), [homepage hero](https://unsplash.com/photos/road-near-lake-_ppNLsFClu8), [article](https://unsplash.com/photos/asphalt-road-surrounded-by-grass-near-mountains-innb1UEpVZg).
