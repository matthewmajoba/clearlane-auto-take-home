# Conversion tracking

How ClearLane's funnel events reach Google Tag Manager, and how to connect Google Ads, GA4 and Meta without a code change.

## What the page sends

Every analytics event is pushed to `window.dataLayer` (see `src/lib/dataLayer.ts`). Each push is flat, so every value maps to one GTM Data Layer Variable:

```js
{
  event: "comparison_started",        // the GTM trigger name
  page_path: "/compare",
  session_id: "3f0c…",                // random, per browser tab session
  landing_variant: "clearlane-age-v1",   // which page the comparison started on
  utm_source: "google",
  utm_campaign: "age_test_q4",
  click_id: "clk_8F2a91",
  attempt: 2,
  comparison_id: "CMP-1A2B3C4D",
  conversion_id: "CMP-1A2B3C4D"       // only on comparison_started; use for dedupe
}
```

| Event | When | Use in ads |
| --- | --- | --- |
| `landing_page_viewed` | Campaign page loads | Funnel denominator |
| `age_selected` | Age range chosen | Micro-conversion / audience |
| `zip_validation_failed` | Invalid ZIP submitted (`reason`) | Diagnose friction |
| `comparison_request_failed` | API error (`error_code`) | Guardrail, never a conversion |
| **`comparison_started`** | **The API confirmed the comparison** | **The conversion** |

Rules the code enforces:

- **No personal answers.** Age range and ZIP code never enter the dataLayer. The event types make it a compile error to add them.
- **One conversion per comparison.** `comparison_started` is pushed at most once per `comparison_id`, and only after a successful API response. A failed attempt followed by a retry counts once.
- **No stale values.** GTM merges pushes into one model, so every push clears the event-specific keys (`reason`, `error_code`, …) left over from earlier events.

## Setting up GTM

1. Add the GTM container snippet to `src/app/layout.tsx` with `next/script` and `strategy="afterInteractive"`, so it loads after the page is usable and doesn't hurt Lighthouse. It isn't included here because there's no real container ID.
2. In GTM, go to **Admin → Import container**, choose `docs/gtm/clearlane-gtm-container.json`, and pick **Merge → Rename conflicting**.
3. Replace the three `Const - …` variables with the real Google Ads conversion ID and label and the GA4 measurement ID.
4. For Meta, add the Meta Pixel base tag from the Community Template Gallery. The included `Meta - Lead` tag sends `eventID` = `conversion_id`, so it dedupes against a server-side Conversions API event with the same ID.
5. Use Preview mode, run through the form on `/compare?utm_source=test&utm_campaign=test&click_id=test`, and check that `comparison_started` fires once with a `conversion_id`.

What the template contains:

| Tag | Fires on | Notes |
| --- | --- | --- |
| Conversion Linker | All pages | Keeps the `gclid` for Google Ads attribution |
| Google tag - GA4 | All pages | |
| GA4 - ClearLane funnel event | Each funnel event | Sends the event name plus page version, UTMs and conversion ID. Mark `comparison_started` as a key event in GA4. |
| Google Ads - Conversion | `comparison_started` | `orderId` = `conversion_id` for dedupe |
| Meta - Lead | `comparison_started` | `eventID` = `conversion_id` |

The template follows GTM's export format, but it hasn't been imported into a live account as part of this take-home, so check it in Preview before publishing.

## Consent

If the site needs a consent banner (it will for EU traffic, and in some US states), set Google Consent Mode defaults before GTM loads and gate the Meta tag on marketing consent. Nothing in the dataLayer push needs to change.

## Reading the funnel

`landing_variant` is on every event (`clearlane-age-v1` for the campaign page, `clearlane-home-v1` for the homepage), so in GA4 or the ad platform the funnel splits by where people started:

- **Primary metric:** sessions with `comparison_started` ÷ sessions with `landing_page_viewed`.
- **Downstream check:** quote requests per `comparison_id` (see the README).
- **For a future A/B test:** give each page version its own `landing_variant` value and the same reports split by version with no other changes.
