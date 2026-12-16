import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

import { checkFullPageScreenshot, checkScreenshot } from '../utils';
import { MICRO_ANIMATION_TIMEOUT } from './visual-constants';

const SECTION_TEST_IDS = [
    'kotlin-ambassador-hero',
    'kotlin-ambassador-program-section',
    'kotlin-ambassador-benefits',
    'kotlin-ambassador-badge',
    'kotlin-ambassador-links',
];

const BENEFITS = [
    'A bigger stage for your work',
    'Connect with the Kotlin team',
    'A community of peers',
    'Join us at KotlinConf',
    'Complimentary JetBrains subscription'
];

const BRAND_ASSETS_URL = '/images/community/ambassadors/ambassador-brand-assets.zip';
const BADGE_URL = '/images/community/ambassadors/ambassador-badge.zip';

const LINKS = [
    { title: 'Terms and Conditions', href: '/community/kotlin-ambassador-terms/' },
    { title: 'Code of Conduct', href: 'https://github.com/jetbrains#code-of-conduct' },
    { title: 'Brand Assets', href: BRAND_ASSETS_URL }
];

const PRIVACY_URL = 'https://www.jetbrains.com/legal/docs/privacy/privacy/';

const TEST_EMAIL = 'ambassador@example.com';

const FEEDBACK_PREPROD_URL = 'https://forms-stgn.w3jbcom-nonprod.aws.intellij.net/feedback';
const FEEDBACK_PRODUCTION_URL = 'https://forms-service.jetbrains.com/feedback';

// Hosts where the invitation form must target the production endpoint; every other host
// (this dev server included) targets the preprod one.
// Keep in sync with PROD_HOSTNAMES in blocks/community/kotlin-ambassador/invitation/invitation.tsx.
const PROD_HOSTNAMES = ['kotlinlang.org', 'staging.kotlinlang.org'];
const FORM_ID = 'contactme/kotlin_ambassadors';
const CONSENT_TYPE = 'mkt.general.complexGoals';
const CORS_HEADERS = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type'
};

const SUCCESS_TRANSITION_TIMEOUT = 2400;


async function mockFeedbackEndpoints(page: Page, options: { productionSucceeds?: boolean } = {}) {
    const preprodRequests: Record<string, unknown>[] = [];
    const productionHits: Record<string, unknown>[] = [];
    const successBody = JSON.stringify({ success: true, cause: [] });

    // Both endpoints answer CORS preflights hermetically, so no request ever
    // leaves the browser, whichever endpoint the form code picks.
    const handle = (requests: Record<string, unknown>[], body: string) => async (route: Route) => {
        const request = route.request();
        if (request.method() === 'OPTIONS') {
            await route.fulfill({ status: 204, headers: CORS_HEADERS });
            return;
        }
        if (request.method() !== 'POST') {
            await route.continue();
            return;
        }

        requests.push(request.postDataJSON());
        await route.fulfill({ status: 200, contentType: 'application/json', body });
    };

    await page.route(FEEDBACK_PREPROD_URL, handle(preprodRequests, successBody));
    await page.route(
        FEEDBACK_PRODUCTION_URL,
        handle(productionHits, options.productionSucceeds ? successBody : '{}')
    );

    return { preprodRequests, productionHits };
}

// Serves the site under an external hostname: every https://<hostname>/... request is
// transparently proxied to the dev server, so the page runs with a production-like
// hostname and the host-dependent form endpoint selection can be tested end-to-end.
async function serveSiteUnderHostname(page: Page, hostname: string) {
    const devServerUrl = new URL(test.info().project.use.baseURL ?? 'http://localhost:3000');

    await page.route(`https://${hostname}/**`, async (route) => {
        const target = new URL(route.request().url());
        target.protocol = devServerUrl.protocol;
        target.host = devServerUrl.host;
        const response = await route.fetch({ url: target.toString() });
        await route.fulfill({ response });
    });
}

// The rescui checkbox input carries `transition: all`, so Playwright's stability wait
// never settles on it — forced checks toggle it. A click that still lands before the form
// hydrates gets reset by React, so retry until the checked state sticks.
async function forceCheck(locator: Locator) {
    await expect(async () => {
        await locator.check({ force: true });
        await expect(locator).toBeChecked();
    }).toPass({ timeout: 5_000 });
}

async function fillAndSubmit(formCard: Locator, withNewsletter: boolean) {
    await formCard.locator('input[name="first_name"]').fill('Ada');
    await formCard.locator('input[name="last_name"]').fill('Lovelace');
    await formCard.locator('input[name="email"]').fill(TEST_EMAIL);
    await forceCheck(formCard.locator('input[name="termsAccepted"]'));
    if (withNewsletter) {
        await forceCheck(formCard.locator('input[name="newsletter_opt_in"]'));
    }
    await formCard.getByRole('button', { name: 'Accept invitation' }).click();
}

async function reachAcceptedState(page: Page) {
    const { preprodRequests } = await mockFeedbackEndpoints(page);

    await fillAndSubmit(page.getByTestId('kotlin-ambassador-form-card'), false);
    await expect.poll(() => preprodRequests.length).toBe(1);
    await expect(page.getByTestId('kotlin-ambassador-title')).toHaveText('Welcome to the Kotlin Ambassadors!');
    await page.waitForTimeout(SUCCESS_TRANSITION_TIMEOUT);
}

const checkSectionShot = (section: Locator) =>
    checkScreenshot(section, { stylePath: ['test/e2e/hide-top-menu.css'] });

test.describe('Kotlin Ambassador welcome page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/community/kotlin-ambassador/');
    });

    test('is hidden from search engines', async ({ page }) => {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            'href',
            /\/community\/kotlin-ambassador\/$/
        );
    });

    test('has the correct title, description and og image', async ({ page }) => {
        await expect(page).toHaveTitle('Kotlin Ambassadors Program');

        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            'content',
            'You’re invited to become a Kotlin Ambassador.'
        );

        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
            'content',
            /\/assets\/images\/open-graph\/ambassadors\.jpg$/
        );
    });

    test('renders every section', async ({ page }) => {
        for (const testId of SECTION_TEST_IDS) {
            await expect(page.getByTestId(testId)).toBeVisible();
        }
    });

    test('hero shows the invitation heading', async ({ page }) => {
        await expect(page.getByTestId('kotlin-ambassador-sign')).toBeVisible();
        await expect(page.getByTestId('kotlin-ambassador-program-title')).toHaveText('Kotlin Ambassadors Program');
        await expect(page.getByTestId('kotlin-ambassador-title')).toHaveText('Congratulations!');

        // The subtitle contains a manual <br /> in the markup, so allow any whitespace in the match.
        await expect(page.getByTestId('kotlin-ambassador-subtitle')).toHaveText(
            /You’re invited to become\s*a Kotlin Ambassador\./
        );
    });

    test('invitation intro matches the program doc', async ({ page }) => {
        const intro = page.getByTestId('kotlin-ambassador-intro');

        await expect(intro.locator('p').nth(0)).toHaveText(
            'Your work makes a difference to the Kotlin community. You share your knowledge, inspire other developers, and help the ecosystem grow – and we’d love to recognize that.'
        );
        await expect(intro.locator('p').nth(1)).toHaveText(
            'We’d love to invite you to join the Kotlin Ambassadors Program: a community of experts, creators, educators, and community leaders who share your passion for Kotlin.'
        );
    });

    test('terms checkbox links to the program terms and privacy policy', async ({ page }) => {
        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        const termsCheckbox = formCard.getByLabel('I agree to the Terms & Conditions and Privacy Policy.');

        await expect(termsCheckbox).toBeAttached();

        // Both documents open in a new tab, so the entered form data is not lost.
        const termsLink = formCard.getByRole('link', { name: 'Terms & Conditions' });
        await expect(termsLink).toHaveAttribute('href', LINKS[0].href);
        await expect(termsLink).toHaveAttribute('target', '_blank');

        const privacyLink = formCard.getByRole('link', { name: 'Privacy Policy' });
        await expect(privacyLink).toHaveAttribute('href', PRIVACY_URL);
        await expect(privacyLink).toHaveAttribute('target', '_blank');
    });

    test('benefits list five perks', async ({ page }) => {
        const cards = page.getByTestId('kotlin-ambassador-benefit-card');

        await expect(cards).toHaveCount(5);

        for (const benefit of BENEFITS) {
            await expect(cards.filter({ hasText: benefit })).toHaveCount(1);
        }
    });

    test('badge card offers the badge kit and keeps its decoration', async ({ page }) => {
        await expect(page.getByTestId('kotlin-ambassador-badge-title')).toHaveText('Let the community know');
        await expect(page.getByTestId('kotlin-ambassador-badge-button')).toHaveText('Get your badge');
        await expect(page.getByTestId('kotlin-ambassador-badge-button')).toHaveAttribute('href', BADGE_URL);
        await expect(page.getByTestId('kotlin-ambassador-badge-decoration').locator('img')).toHaveCount(3);
    });

    test('offers the badge and the brand assets as separate downloads', async ({ page }) => {
        const badgeHref = await page.getByTestId('kotlin-ambassador-badge-button').getAttribute('href');
        const assetsHref = await page
            .getByTestId('kotlin-ambassador-link')
            .filter({ hasText: 'Brand Assets' })
            .getAttribute('href');

        // The badge and the program brand assets are different kits (KTL-5273).
        expect(badgeHref).toBe(BADGE_URL);
        expect(assetsHref).toBe(BRAND_ASSETS_URL);

        // Both kit zips are actually served by the site.
        const responses = await Promise.all([page.request.get(BADGE_URL), page.request.get(BRAND_ASSETS_URL)]);
        for (const response of responses) {
            expect(response.status()).toBe(200);
        }
    });

    test('footer links list the program resources', async ({ page }) => {
        const links = page.getByTestId('kotlin-ambassador-link');

        await expect(links).toHaveCount(3);

        for (const [index, link] of LINKS.entries()) {
            await expect(links.nth(index)).toHaveText(link.title);
            await expect(links.nth(index)).toHaveAttribute('href', link.href);
        }
    });

    test('form reports every missing required field', async ({ page }) => {
        const formCard = page.getByTestId('kotlin-ambassador-form-card');

        await formCard.getByRole('button', { name: 'Accept invitation' }).click();

        // The three required inputs report their errors at once.
        await expect(formCard.getByText('This field is required')).toHaveCount(3);
    });

    test('form requires the terms acceptance', async ({ page }) => {
        const feedbackRequests: unknown[] = [];

        await page.route(FEEDBACK_PREPROD_URL, (route) => {
            if (route.request().method() !== 'POST') {
                route.continue();
                return;
            }

            feedbackRequests.push(route.request().postDataJSON());
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ success: true, cause: [] })
            });
        });

        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        await formCard.locator('input[name="first_name"]').fill('Ada');
        await formCard.locator('input[name="last_name"]').fill('Lovelace');
        await formCard.locator('input[name="email"]').fill(TEST_EMAIL);
        await formCard.getByRole('button', { name: 'Accept invitation' }).click();

        // The terms acceptance is enforced by the submitter, so its error appears next.
        await expect(formCard.getByText('This field is required')).toHaveCount(1);
        expect(feedbackRequests).toHaveLength(0);
    });

    test('form rejects an invalid email', async ({ page }) => {
        const formCard = page.getByTestId('kotlin-ambassador-form-card');

        await formCard.locator('input[name="first_name"]').fill('Ada');
        await formCard.locator('input[name="last_name"]').fill('Lovelace');
        await formCard.locator('input[name="email"]').fill('not-an-email');
        await forceCheck(formCard.locator('input[name="termsAccepted"]'));
        await formCard.getByRole('button', { name: 'Accept invitation' }).click();

        await expect(formCard.getByText('E-mail address is not correct')).toHaveCount(1);
    });

    test('submits to the preprod Forms Service and never to production', async ({ page }) => {
        const { preprodRequests, productionHits } = await mockFeedbackEndpoints(page);

        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        await fillAndSubmit(formCard, false);

        await expect.poll(() => preprodRequests.length).toBe(1);
        expect(productionHits).toHaveLength(0);

        // The canonical @webteam/forms submitter also injects the marketing data
        // (origin + utm params), same as every other form in the repo.
        expect(preprodRequests[0]).toMatchObject({
            formid: FORM_ID,
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: TEST_EMAIL,
            newsletter_opt_in: false,
            privacyConsentType: [CONSENT_TYPE],
            marketingData: expect.objectContaining({
                origin: expect.stringContaining('/community/kotlin-ambassador/')
            })
        });
    });

    for (const host of PROD_HOSTNAMES) {
        test(`submits to the production Forms Service on ${host}`, async ({ page }) => {
            const { preprodRequests, productionHits } = await mockFeedbackEndpoints(page, { productionSucceeds: true });
            await serveSiteUnderHostname(page, host);

            await page.goto(`https://${host}/community/kotlin-ambassador/`);
            const formCard = page.getByTestId('kotlin-ambassador-form-card');
            await fillAndSubmit(formCard, false);

            await expect.poll(() => productionHits.length).toBe(1);
            expect(preprodRequests).toHaveLength(0);
            expect(productionHits[0]).toMatchObject({
                formid: FORM_ID,
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: TEST_EMAIL,
                newsletter_opt_in: false,
                privacyConsentType: [CONSENT_TYPE]
            });
        });
    }

    test('sends the newsletter opt-in when the checkbox is checked', async ({ page }) => {
        const { preprodRequests, productionHits } = await mockFeedbackEndpoints(page);

        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        await fillAndSubmit(formCard, true);

        await expect.poll(() => preprodRequests.length).toBe(1);
        expect(productionHits).toHaveLength(0);
        expect(preprodRequests[0]).toMatchObject({ newsletter_opt_in: true });
    });

    test('switches to the success state after a successful submit', async ({ page }) => {
        const { preprodRequests } = await mockFeedbackEndpoints(page);

        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        await fillAndSubmit(formCard, false);

        await expect.poll(() => preprodRequests.length).toBe(1);
        await expect(page.getByTestId('kotlin-ambassador-title')).toHaveText('Welcome to the Kotlin Ambassadors!');
        await expect(page.getByTestId('kotlin-ambassador-subtitle')).toHaveText(
            'Thank you for everything you bring to the Kotlin community. Explore your benefits, get your badge, and let the community know.'
        );

        await expect(page.getByTestId('kotlin-ambassador-form-card')).toHaveCount(0);
        await expect(page.getByTestId('kotlin-ambassador-intro')).toHaveCount(0);
        await expect(page.getByTestId('kotlin-ambassador-gradient-card')).toHaveCount(0);
    });

    test('keeps the program sections after accepting', async ({ page }) => {
        const { preprodRequests } = await mockFeedbackEndpoints(page);

        await fillAndSubmit(page.getByTestId('kotlin-ambassador-form-card'), false);
        await expect.poll(() => preprodRequests.length).toBe(1);
        await expect(page.getByTestId('kotlin-ambassador-title')).toHaveText('Welcome to the Kotlin Ambassadors!');

        for (const testId of ['kotlin-ambassador-benefits', 'kotlin-ambassador-badge', 'kotlin-ambassador-links']) {
            await expect(page.getByTestId(testId)).toBeVisible();
        }
    });

    test('completes a reCaptcha challenge when the Forms Service asks for an assessment', async ({ page }) => {
        const assessments: unknown[] = [];
        const productionHits: Record<string, unknown>[] = [];

        // Single handler for the whole preprod host (pattern: test/e2e/lts.spec.ts captcha
        // tests): the OPTIONS preflight, the /feedback POST answered with a challenge, and
        // the /assessment retry derived from the submit URL — all hermetic in one place.
        await page.route(`${new URL(FEEDBACK_PREPROD_URL).origin}/**`, async (route) => {
            const request = route.request();
            if (request.method() === 'OPTIONS') {
                await route.fulfill({ status: 204, headers: CORS_HEADERS });
                return;
            }
            if (request.url() === FEEDBACK_PREPROD_URL) {
                await route.fulfill({
                    status: 429,
                    headers: CORS_HEADERS,
                    json: {
                        success: false,
                        assessment: {
                            assessmentType: 'reCaptcha v3',
                            requestId: 'test-request',
                            captchaDetails: { siteKey: 'test-site-key' }
                        }
                    }
                });
                return;
            }
            if (new URL(request.url()).pathname === '/assessment') {
                assessments.push(request.postDataJSON());
                await route.fulfill({ headers: CORS_HEADERS, json: { success: true } });
                return;
            }
            await route.abort();
        });

        await page.route(FEEDBACK_PRODUCTION_URL, (route) => {
            if (route.request().method() !== 'POST') {
                route.continue();
                return;
            }

            productionHits.push(route.request().postDataJSON());
            route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
        });

        // Minimal reCaptcha v3 script mock (same as in the LTS captcha tests): the
        // submitter loads the script by site key from the assessment response.
        await page.route('https://www.google.com/recaptcha/api.js?**', (route) =>
            route.fulfill({
                contentType: 'application/javascript',
                body: "window.grecaptcha = { ready: (done) => done(), execute: async () => 'test-token' };"
            })
        );

        const formCard = page.getByTestId('kotlin-ambassador-form-card');
        await fillAndSubmit(formCard, false);

        await expect.poll(() => assessments.length).toBe(1);
        expect(assessments[0]).toEqual({
            requestId: 'test-request',
            assessmentResponse: { token: 'test-token', type: 'reCaptcha v3' }
        });
        expect(productionHits).toHaveLength(0);

        await expect(page.getByTestId('kotlin-ambassador-title')).toHaveText('Welcome to the Kotlin Ambassadors!');
    });

    test('check full page', async ({ page }) => {
        await checkFullPageScreenshot(page, {
            stylePath: ['test/e2e/kotlin-ambassador/mask-section-contents.css']
        });
    });

    test('check hero section', async ({ page }) => {
        await checkSectionShot(page.getByTestId('kotlin-ambassador-hero'));
    });

    test('check invitation card', async ({ page }) => {
        await page.waitForTimeout(MICRO_ANIMATION_TIMEOUT);

        await checkSectionShot(page.getByTestId('kotlin-ambassador-invitation'));
    });

    test('check benefits section', async ({ page }) => {
        await checkSectionShot(page.getByTestId('kotlin-ambassador-benefits'));
    });

    test('check badge section', async ({ page }) => {
        await checkSectionShot(page.getByTestId('kotlin-ambassador-badge'));
    });

    test('check links section', async ({ page }) => {
        await checkSectionShot(page.getByTestId('kotlin-ambassador-links'));
    });

    test('check hero section (accepted)', async ({ page }) => {
        await reachAcceptedState(page);
        await checkSectionShot(page.getByTestId('kotlin-ambassador-hero'));
    });

    test('check full page (accepted)', async ({ page }) => {
        await reachAcceptedState(page);
        await checkFullPageScreenshot(page, {
            stylePath: ['test/e2e/kotlin-ambassador/mask-section-contents.css']
        });
    });
});
