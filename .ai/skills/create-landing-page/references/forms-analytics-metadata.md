# Forms, analytics and metadata · kotlinlang.org

When the page has a lead-capture form, tracking requirements, or non-default metadata.
Everything here is wired through the site's own primitives — no GTM snippets, no
third-party form embeds (conventions R9).

## Metadata

All metadata flows through the `LandingLayout` props
(`components/landing-layout/landing-layout.tsx`) — the page adds no `<Head>` of its own
except structured data (see FAQ below):

| prop | what it is |
|---|---|
| `title` (required) | the `<title>`, og:title, twitter:title |
| `description` | meta description, og:description, twitter:description |
| `ogImageName` | file name in `assets/images/open-graph/` (1280×720 class image); omit → `general.png` fallback |
| `theme` / `footerTheme` | `'light'` or `'dark'` (default dark) — conventions R10 |
| `hideTopMenu` | most campaign landings hide the top menu |
| `currentTitle`, `currentUrl`, `topMenuItems`… | only when the page keeps a top menu |
| `dataTestId` | `"<slug>-page"` |
| `canonical` | omit — derived from the route via `getCanonicalUrl` (`utils/site-config.ts`) |

- Twitter card is `summary_large_image`, `twitter:site` `@kotlin` — handled by the layout.
- `ogImageName` must name an existing file in `assets/images/open-graph/`; a missing share
  image is recorded in `REVIEW.md` (conventions R1).
- An FAQ block with real questions ships FAQPage JSON-LD in `Head`
  (`components/columned-faq` does this; `blocks/compose-multiplatform/faq/faq.tsx`).

## Analytics

`trackEvent` from `@/utils/event-logger`:

```ts
trackEvent({ eventCategory: '…', eventAction: '…', eventLabel: '…', value?: number, customParameters?: {…} });
```

It pushes `{ event: 'GAEvent', … }` onto `window.dataLayer`; the GTM container picks it
up. Rules:

- Wire `trackEvent` **by default on every interactive element** the page adds: video
  play/pause, form submit, tabs, switchers, carousels, and any other state-changing
  control. Marketing does not need to ask for these.
- Plain links and CTA buttons get **no** event of their own: GTM already tracks every
  link click on the site.
- One `trackEvent` on the control's real handler (the `onClick` of the actual control),
  not a wrapper div.
- Name events after the pattern of the nearest existing implementation below — the
  action in `eventAction`, the target in `eventLabel`; do not invent a new scheme.
- List every wired event in `REVIEW.md` (event + where it fires), so the reviewer can
  check the tracking plan.
- Reference implementations: `blocks/state-of-kotlin-2026/{hero,section-nav,download-cta}`,
  `blocks/server-side/*`, `blocks/multiplatform/*` (switchers, carousels),
  `blocks/compose-multiplatform/platform-benefits-block/phone-video.tsx` (video states).

## Forms

The site's forms go through `@webteam/forms` `createFormServiceSubmitter` — never a raw
`fetch` to a form endpoint, never an embedded third-party form.

Reference implementation — the LTS lead form:

- `blocks/lts/forms/submit-contact.ts`:
  - `createFormServiceSubmitter('https://forms-service.jetbrains.com/feedback')`;
  - `FORM_ID` (`'consent/10118'` there) and `CONSENT_ID` (`'mkt.general.user-intention'`);
  - async work-email validation against
    `https://account.jetbrains.com/services/rest/validation/v1/checkEmail` (free/disposable/
    educational addresses rejected), returning human-readable error strings.
- Consent options are fetched at runtime from
  `resources.jetbrains.com/services/consentOptions?consentId=…` — the consent text is not
  hard-coded.
- Other examples: `blocks/kotlin-security-newsletter/newsletter-form.tsx`,
  `blocks/education/subscription-form/subscription-form.tsx`.

Rules:

- **A `FORM_ID`/`CONSENT_ID` pair is provisioned per campaign** on the forms service. If
  the brief does not supply one, that is a blocking open question for `REVIEW.md` — never
  reuse another campaign's ID, never invent one.
- Known limitation of `@webteam/forms` 0.23.3: a failed reCAPTCHA script load cannot be
  retried in the same page session (the failed script tag is treated as loaded). Do not
  build a workaround; note it in `REVIEW.md` if the form's flow depends on reCAPTCHA.
- Validation errors are human-readable strings returned by validators, shown next to the
  field — the same tone as the shipped forms.

## E2E for forms and tracking

Forms specs mock every external endpoint before the page loads — the patterns to copy are
in `test/e2e/lts.spec.ts` and `test/e2e/kotlin-security-newsletter.spec.ts`:
forms-service submit, consent options, reCAPTCHA v3, the email-validation endpoint, and the
assessment endpoint. A tracking requirement gets an assertion that the event lands
(`window.dataLayer` push with the expected event fields) on the tracked control's action.
