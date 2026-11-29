# ClearLane Auto: frontend take-home

Three connected pages for ClearLane Auto, a fictional auto insurance comparison and referral service. Built with Next.js 16, React 19 and TypeScript, styled with CSS Modules.

**Live preview:** https://clearlane-auto-take-home.vercel.app/compare

To see it the way someone coming from an ad would: [/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91](https://clearlane-auto-take-home.vercel.app/compare?utm_source=google&utm_campaign=age_test_q4&click_id=clk_8F2a91)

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

The form posts to a mock API inside the app that waits 0.7 seconds before it responds. There are two ways to make it fail:

- Add `mock_error=once` to the URL (the first submit fails and the retry goes through) or `mock_error=always`. Example: `/compare?mock_error=once`
- Open **Debug** in the dark bar at the top of any page and pick *Fail once* or *Always fail*.

When it fails, both answers stay filled in, an error message shows up, and the button changes to **Try again**. Extra clicks are ignored while a request is still going.

## Screenshots

In `docs/screenshots/`:

- Mobile: `mobile-campaign.png`, `mobile-home.png`, `mobile-article.png`
- Desktop: `desktop-campaign.png`, `desktop-home.png`
- Extras: the ZIP error, request error and success states, and the debug panel

## Task 1: Campaign landing page

### Three changes

**1. Match the ad, then get straight to the first question**

The ad says "Compare auto insurance options for your age," so the page opens with *"Car insurance options for drivers your age"* and one line under it: *"Two quick questions, then see your options."* The age buttons sit right below in the same card, over a photo of an open road. The reference leads with "Save up to $950," which isn't what the ad promised and makes people wonder what the catch is. Everything above the form is something people have to read before they act, so I kept it short.

Expected effect: fewer bounces and more people answering the first question.

**2. Clean age ranges and a short path**

The ranges go from 18-24 up to 65+ and none of them overlap. The reference had 55-65 and 65+, which makes a 65 year old stop and think about which one to pick. One tap takes you to the ZIP step, your age stays on screen with a Change button, and the label goes from "Question 1 of 2" to "Last question" so people know they're almost done. People drop off when they can't tell how long a form is or worry they'll lose what they entered.

Expected effect: more people getting through the ZIP step.

**3. Build trust honestly and make mistakes easy to recover from**

The reference leans on customer counts and partner claims, and the brief rules those out. I used things that are true instead: a "What happens next" section, a preview of what the comparison looks like, and simple reasons to trust ClearLane (it's independent, it isn't an insurer, and it's upfront about how it gets paid). People on these pages are usually asking themselves "is this legit?" and "am I going to get spammed?", so those answers are on the page. On the form, ZIP errors say exactly what's wrong, a failed request keeps both answers, and the closing section at the bottom lets people answer the age question there as well. A small mistake shouldn't be the reason someone leaves.

Expected effect: more completed comparisons and fewer sessions lost after an error.

### How I'd test it

I'd run a 50/50 A/B test of the reference page against this one, keeping each visitor on the same version.

The primary metric is successful comparison starts divided by campaign page visits (`comparison_started` / `landing_page_viewed`). Assuming a 20% baseline and a 10% relative lift to detect, that comes out to roughly 6,500 visits per version. Those numbers are only for illustration. I'd run it for at least two full weeks so both weekdays and weekends are in the data.

For the downstream quality metric I'd track quote requests per comparison start. If the page makes starting easier but mostly brings in people who were never going to follow through, that number drops. I'd only call the new page the winner if the primary metric goes up and this one holds steady or improves.

This is what I'd propose and what I expect to happen. I haven't measured a lift.

### Attribution and events

- `utm_source`, `utm_campaign` and `click_id` are read from the entry URL and kept for the session. They're added to every link into the comparison flow and sent with the submission.
- Events are logged to the console, shown in the debug panel, and pushed to `window.dataLayer` so they're ready for Google Tag Manager. The events are `landing_page_viewed`, `age_selected`, `zip_validation_failed`, `comparison_request_failed` and `comparison_started`.
- `comparison_started` only fires after a successful submission. Validation errors and failed requests don't trigger it.
- The age range and ZIP never go into analytics events. They're only sent in the submission itself.

## Task 2: Homepage

### Two ideas adapted from Lemonade

1. **One question at a time.** Lemonade asks one short question per screen with big answers you can tap. I did the same here: the age range, then the ZIP code, and that's it. The audience is drivers 35 to 65 who find insurance confusing, and one easy question feels a lot lighter than a full form.
2. **Explaining coverage with real situations.** Lemonade talks about coverage in terms of things that actually happen, like your car getting stolen. The coverage explorer works the same way. Each example lists what it covers and what it doesn't in plain words, like "Repairs to your car after a crash." Most people in this audience want to know if hail damage is covered. They don't need a definition of "comprehensive."

### Homepage vs. campaign page

| | Campaign page | Homepage |
| --- | --- | --- |
| Visitor | Clicked an ad and is ready to compare | Doesn't know ClearLane yet |
| Job | Answer two questions | Explain the service, then invite them to compare |
| Layout | No navigation, so the form is the only way forward | Full navigation, how it works, coverage explorer, guides and FAQ |
| Search | Hidden from search engines (paid traffic only) | Indexed |

Someone who clicked the ad already knows what they want, so the campaign page takes away the navigation and keeps them on the two questions. Someone landing on the homepage probably hasn't heard of ClearLane, so it explains the service first and gives them room to look around. I still put the age question in the homepage hero so anyone who's ready can start right there.

## Verification notes

- **Widths:** all three pages checked at 375px and 1440px, plus tablet widths for the header.
- **Keyboard:** the whole flow, the mobile menu (Escape closes it and puts focus back on the button), the coverage explorer (arrow keys), the FAQ accordion and the table of contents.
- **Focus, labels and errors:** every control has a visible focus state, the ZIP field has a real label, and errors are announced and tied to the field.
- **Accessibility:** automated axe scans (WCAG 2.2 AA) on every page and form state.
- **Links:** every comparison link on every page carries the campaign params.
- **Images:** served through `next/image` with fixed dimensions, so nothing shifts while the page loads.
- **Automated tests:** unit tests for validation and attribution, and Playwright tests for the flows above at both widths.
- **Lighthouse (mobile):** 96-97 for performance and 100 for accessibility and best practices on every page. The photo heroes cost a few performance points. I decided that was worth it since the brief asks for purposeful photography.

## AI usage

I used Claude Code as a coding assistant throughout the project. I made the product and design calls: I looked at Lemonade, Corgi and other comparison sites, decided what to cut, picked the photos, and worked out the copy and how to build trust without made-up numbers. Claude wrote a lot of the code and first drafts of the copy. I reviewed every change in the browser at phone and desktop sizes before keeping it.

How I checked its work:

- Ran the automated tests, accessibility scans and Lighthouse
- Clicked through everything by hand at 375px and 1440px. That caught real bugs, like the page jumping down after choosing an age, the header wrapping at tablet width, and a phone layout that scrolled sideways.
- Went through the copy against the brief's rules, so there are no invented customer counts, partners, testimonials or savings, and no unsupported numbers in the article

## Time spent

About 6 hours total. Roughly 2.5 on the campaign page, 2 on the homepage, and 1.5 on the article, testing and this README.

## Known limitations and next steps

- The mock API doesn't store anything, so there's nothing to report on after a submission. The next step would be a real endpoint with storage.
- The browser Back button leaves the page instead of going back to the age step. I'd fix that by pushing each step into the browser history.
- There's no GTM container installed since there are no real IDs. I included a template in `docs/gtm/`, and `docs/tracking.md` explains the setup.
- I haven't tested with a screen reader yet, or in Safari and Firefox.
- The dark reviewer bar at the top (page switch, Debug, guided demo) is only there for reviewers. Setting `NEXT_PUBLIC_REVIEWER_TOOLS=off` removes it for real traffic.

## Credits

Photos are free images from Unsplash, used under the [Unsplash License](https://unsplash.com/license): [campaign hero](https://unsplash.com/photos/rocks-near-road-7m-Dt6NwCnI), [homepage hero](https://unsplash.com/photos/road-near-lake-_ppNLsFClu8), [article](https://unsplash.com/photos/asphalt-road-surrounded-by-grass-near-mountains-innb1UEpVZg).
