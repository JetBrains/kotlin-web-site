import { expect, test } from '@playwright/test';
import { LtsPage } from '../page/lts-page';
import { testSelector } from '../utils';
import { CONTACT_TEAM_URL, LTS_URL, NEWSLETTER_URL, PUBLIC_SUPPORT_URL } from '../../blocks/lts/constants';

const FORMS_SERVICE_URL = 'https://forms-service.jetbrains.com/feedback';
const EMAIL_VALIDATION_PATH = '/services/rest/validation/v1/checkEmail';
const CORS_HEADERS = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, OPTIONS, POST',
    'access-control-allow-headers': 'content-type',
};

test.beforeEach(async ({ page }) => {
    await page.route(
        'https://resources.jetbrains.com/services/consentOptions?consentId=mkt.general.user-intention',
        (route) => route.fulfill({
            headers: CORS_HEADERS,
            json: {
                shortText: 'I understand how my data will be processed.',
                text: 'This inquiry uses the <a href="https://www.jetbrains.com/legal/docs/privacy/privacy/">JetBrains Privacy Notice</a>.',
            },
        })
    );
});

for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
]) {
    test.describe(`Kotlin LTS at ${viewport.width}px`, () => {
        test.use({ viewport });

        let lts: LtsPage;

        test.beforeEach(async ({ page }) => {
            lts = new LtsPage(page);
            await lts.init();
        });

        test('marks the LTS section as current in the Solutions menu on every LTS page', async () => {
            test.skip(viewport.width === 390, 'Mobile shows the burger menu and the compact logo instead');

            const navbar = lts.page.locator(testSelector('header'));
            for (const pageUrl of [LTS_URL, CONTACT_TEAM_URL]) {
                await lts.page.goto(pageUrl);
                await navbar.getByText('Solutions').click();
                await expect(navbar.getByText('Kotlin LTS')).toBeVisible();
                // The current section is rendered as plain text; the other Solutions items stay links
                await expect(navbar.getByRole('link', { name: 'Kotlin LTS' })).toHaveCount(0);
                await expect(navbar.getByRole('link', { name: 'Multiplatform' }).first()).toBeVisible();
            }
        });

        test('shows the same top menu on every LTS page', async () => {
            const title = 'Kotlin Long-Term Security Support';
            const isMobile = viewport.width === 390;
            for (const pageUrl of [LTS_URL, CONTACT_TEAM_URL, NEWSLETTER_URL]) {
                await lts.page.goto(pageUrl);
                await lts.page.locator('html.hydrated').waitFor();
                const menu = lts.page.getByTestId('top-menu');
                const overviewLink = menu.getByRole('link', { name: 'Overview', exact: true });
                if (isMobile) {
                    const activeItem = pageUrl === NEWSLETTER_URL ? 'Security Newsletter' : 'Overview';
                    await menu.getByRole('button', { name: activeItem, exact: true }).click();
                    const dropdown = lts.page.getByRole('navigation').filter({ hasText: title });
                    await expect(dropdown.getByText(title, { exact: true })).toBeVisible();
                    await expect(dropdown.getByRole('link', { name: 'Overview', exact: true }).first()).toHaveAttribute(
                        'href',
                        LTS_URL
                    );
                } else {
                    const home = menu.getByRole('link', { name: title, exact: true });
                    await expect(home).toBeVisible();
                    await expect(home).toHaveAttribute('href', LTS_URL);
                    if (pageUrl === LTS_URL) {
                        await expect(menu.getByText('Overview', { exact: true })).toBeVisible();
                        await expect(overviewLink).toHaveCount(0);
                    } else {
                        await expect(overviewLink).toHaveAttribute('href', LTS_URL);
                    }
                }
                const newsletterLink = lts.page.getByRole('link', { name: 'Security Newsletter', exact: true });
                if (pageUrl === NEWSLETTER_URL && !isMobile) {
                    await expect(newsletterLink).toHaveCount(0);
                    await expect(lts.page.getByText('Security Newsletter', { exact: true }).first()).toBeVisible();
                } else {
                    await expect(newsletterLink).toHaveAttribute('href', NEWSLETTER_URL);
                }
                await expect(menu.getByRole('link', { name: 'Contact team', exact: true })).toHaveAttribute(
                    'href',
                    CONTACT_TEAM_URL
                );
                await expect(menu.getByRole('link', { name: /^(Coverage|How it works|FAQ|Support overview)$/ })).toHaveCount(0);
            }
        });

        test('keeps the section order, compact coverage, and restored Gradle workflow', async () => {
            await expect(lts.main.getByRole('heading', { level: 1 })).toHaveText(
                'Kotlin Long-Term Security Support'
            );
            expect(
                await lts.main
                    .locator(':scope > section')
                    .evaluateAll((sections) => sections.map((section) => section.getAttribute('data-testid')))
            ).toEqual([
                'lts-hero',
                'lts-constraints',
                'lts-coverage',
                'lts-how',
                'lts-benefits',
                'lts-newsletter',
                'lts-faq',
                'lts-cta',
            ]);
            await expect(lts.coverage.getByRole('listitem').getByRole('heading', { level: 3 })).toHaveText([
                'Kotlin',
                'kotlinx libraries',
                'Ktor',
                'Exposed',
                'Compose Multiplatform',
            ]);
            await expect(lts.coverage.getByRole('listitem')).toHaveCount(5);
            await expect(lts.coverage.getByRole('list').getByRole('link')).toHaveCount(0);
            await expect(lts.coverage.getByRole('listitem').filter({ hasText: 'kotlinx libraries' })).toContainText(
                'coroutines and serialization'
            );
            await expect(lts.benefits.getByRole('link', { name: 'Public support policy' })).toHaveAttribute(
                'href',
                PUBLIC_SUPPORT_URL
            );
            await expect(lts.process.getByRole('heading', { level: 2 })).toHaveText(
                'How it works in your workflow'
            );
            await expect(lts.process).toContainText('with no migration project required');
            await expect(lts.process.getByRole('listitem')).toHaveText([
                'Minimal, targeted changes on top of your current version',
                'Drop-in artifacts from a subscriber-only repository',
                'Direct notifications when a security fix is available',
            ]);
            const code = lts.process.getByTestId('lts-how-code').locator('pre');
            await expect(code).toContainText('// settings.gradle.kts');
            await expect(code).toContainText('// build.gradle.kts');
            await expect(code).toContainText('kotlin("jvm") version "2.x.y-lts.N"');
            expect(await lts.expectNoOverflow()).toBe(true);
            await expect(lts.main.getByText('Show handoff notes')).toHaveCount(0);
        });

        test('shows the public support scope and terms for Kotlin 2.4', async () => {
            const constraints = lts.page.getByTestId('lts-constraints');
            const timeline = constraints.getByRole('table', { name: 'Kotlin security support by version' });
            await expect(timeline.getByRole('columnheader')).toHaveText([
                'Kotlin 2.3 and earlier',
                'Kotlin 2.4',
            ]);
            await expect(
                timeline.getByRole('cell', { name: 'Kotlin standard library for the JVM', exact: true })
            ).toBeVisible();
            const publicSupport = timeline.getByRole('rowheader', { name: /^Free public support/ });
            await expect(publicSupport.getByText('Current: Kotlin 2.4 through December 2027', { exact: true })).toBeVisible();
            const info = publicSupport.getByRole('button', { name: 'Free public support terms' });
            await info.focus();
            await expect(constraints.getByText('18 months of support per language release')).toBeVisible();
            await expect(constraints.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
                'href',
                PUBLIC_SUPPORT_URL
            );
        });

        test('keeps the approved light surfaces and loads the artwork without overflow', async () => {
            await expect(lts.hero).toHaveCSS('background-color', 'rgb(245, 242, 255)');
            await expect(lts.footer).toHaveCSS('background-color', 'rgb(255, 255, 255)');
            for (const section of [lts.hero, lts.benefits, lts.cta]) {
                await section.scrollIntoViewIfNeeded();
                for (const artwork of await section.locator('img').all()) {
                    await expect
                        .poll(() => artwork.evaluate((img: HTMLImageElement) => img.naturalWidth))
                        .toBeGreaterThan(0);
                }
            }
            expect(await lts.expectNoOverflow()).toBe(true);
            const contrast = await lts.footer.getByRole('link', { name: 'Contributing to Kotlin' }).evaluate((el) => {
                const rgb = getComputedStyle(el)
                    .color.match(/[\d.]+/g)
                    .map(Number);
                const linear = rgb.slice(0, 3).map((value) => {
                    const channel = value / 255;
                    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
                });
                return 1.05 / (0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2] + 0.05);
            });
            expect(contrast).toBeGreaterThanOrEqual(4.5);
        });

        test('routes every Contact team action to the same inquiry', async ({
            page,
        }) => {
            const contacts = page.getByRole('link', { name: 'Contact team', exact: true });
            await expect(contacts).toHaveCount(3);
            for (const contact of await contacts.all()) await expect(contact).toHaveAttribute('href', CONTACT_TEAM_URL);
            await expect(lts.hero.getByRole('link')).toHaveCount(2);
            const included = lts.hero.getByRole('link', { name: "What's included" });
            await expect(included).toHaveAttribute('href', '#coverage');
            await included.click();
            await expect(lts.coverage.getByRole('heading', { level: 2 })).toBeInViewport();
            await lts.cta.getByRole('link', { name: 'Contact team', exact: true }).click();
            await expect(page).toHaveURL(new RegExp(`${CONTACT_TEAM_URL}$`));
            await expect(page.getByRole('heading', { level: 1 })).toHaveText('Discuss a paid subscription');
            await expect(page.getByRole('checkbox')).toHaveCount(0);
            await expect(page.getByRole('textbox', { name: 'Email address *' })).toBeEnabled();
            const teamSize = page.getByRole('group', { name: 'Engineering team size *' });
            await expect(teamSize.locator(testSelector('radio-button-list'))).toHaveCSS('border-top-width', '0px');
            expect(await lts.expectNoOverflow()).toBe(true);
        });

        test('animates the hero briefly and reveals cards only on their first entry', async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'no-preference' });
            await page.reload();
            await page.locator('html.hydrated').waitFor();

            const heroMotion = await lts.hero.locator('img').evaluateAll((images) =>
                images.map((image) => {
                    const style = getComputedStyle(image);
                    return {
                        name: style.animationName,
                        seconds: parseFloat(style.animationDuration),
                        iterations: style.animationIterationCount,
                    };
                })
            );
            for (const motion of heroMotion) {
                expect(motion.name).not.toBe('none');
                expect(motion.seconds).toBeGreaterThan(0);
                expect(motion.seconds).toBeLessThanOrEqual(5);
                expect(motion.iterations).toBe('1');
            }

            for (const card of [
                lts.coverage.getByRole('listitem').first(),
            ]) {
                await card.scrollIntoViewIfNeeded();
                await expect.poll(() => card.evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
                await card.evaluate((element) =>
                    Promise.all(element.getAnimations().map((animation) => animation.finished))
                );
                await expect(card).toHaveCSS('opacity', '1');
                await lts.hero.scrollIntoViewIfNeeded();
                await card.scrollIntoViewIfNeeded();
                await page.evaluate(() =>
                    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
                );
                expect(await card.evaluate((element) => element.getAnimations().length)).toBe(0);
            }
            expect(await lts.expectNoOverflow()).toBe(true);
        });

        test('reveals the support timeline once and does not replay it', async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'no-preference' });
            await page.reload();
            await page.locator('html.hydrated').waitFor();

            const timeline = page.getByTestId('lts-constraints-timeline');
            await timeline.scrollIntoViewIfNeeded();
            await page.evaluate(() =>
                new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            );
            const plaques = timeline.getByRole('cell', {
                name: /Kotlin standard library for the JVM|Backported security fixes/,
            });
            await expect(plaques).toHaveCount(2);
            await expect
                .poll(() => timeline.evaluate((element) => element.getAnimations({ subtree: true }).length))
                .toBe(0);
            for (const plaque of await plaques.all()) {
                await expect(plaque).toBeVisible();
                await expect(plaque).not.toHaveCSS('clip-path', /inset\(0px 100%/);
            }
            await lts.hero.scrollIntoViewIfNeeded();
            await timeline.scrollIntoViewIfNeeded();
            expect(await timeline.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
        });

        test('shows the support timeline without motion when reduced motion is on', async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.reload();
            await page.locator('html.hydrated').waitFor();

            const timeline = page.getByTestId('lts-constraints-timeline');
            await timeline.scrollIntoViewIfNeeded();
            await expect(timeline.getByRole('cell', {
                name: 'Backported security fixes for the Kotlin components and versions you choose',
                exact: true,
            })).toBeVisible();
            expect(await timeline.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
        });

        test('stops active motion and keeps all cards visible with reduced motion', async ({ page }) => {
            await lts.coverage.getByRole('listitem').first().scrollIntoViewIfNeeded();
            await expect
                .poll(() =>
                    lts.coverage.getByRole('listitem').first().evaluate((element) => element.getAnimations().length)
                )
                .toBeGreaterThan(0);
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await expect
                .poll(() => lts.main.evaluate((element) => element.getAnimations({ subtree: true }).length))
                .toBe(0);

            await page.reload();
            await page.locator('html.hydrated').waitFor();
            for (const card of [
                ...(await lts.coverage.getByRole('listitem').all()),
            ]) {
                await card.scrollIntoViewIfNeeded();
                await expect(card).toHaveCSS('opacity', '1');
                await expect(card).toBeVisible();
            }
            await lts.faq.getByRole('button', { name: 'What happens after I contact the team?' }).click();
            await expect(lts.faq.getByText(/We’ll review your components/)).toBeVisible();
            expect(await lts.main.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
            expect(await lts.expectNoOverflow()).toBe(true);
        });

        test('supports keyboard opening and closing of the initially collapsed FAQ', async () => {
            await expect(lts.faq.getByRole('button', { expanded: false })).toHaveCount(8);
            const question = lts.faq.getByRole('button', { name: 'What happens after I contact the team?' });
            const answer = lts.faq.getByText(/We’ll review your components/);
            await expect(answer).toBeHidden();
            await question.focus();
            await question.press('Enter');
            await expect(question).toHaveAttribute('aria-expanded', 'true');
            await expect(answer).toBeVisible();

            const policyQuestion = lts.faq.getByRole('button', {
                name: 'What does paid support add to public Kotlin security support?',
            });
            await policyQuestion.click();
            const policyLink = lts.faq.getByRole('link', { name: 'Read the public support policy' });
            await expect(policyLink).toBeVisible();
            await expect(policyLink).toHaveAttribute('href', PUBLIC_SUPPORT_URL);
            await expect(answer).toBeVisible();

            await question.press('Space');
            await expect(question).toHaveAttribute('aria-expanded', 'false');
            await expect(answer).toBeHidden();
            await expect(policyLink).toBeVisible();
            expect(await lts.expectNoOverflow()).toBe(true);
        });

        test('validates and submits a paid support inquiry with the agreed consent', async ({ page }) => {
            const emailChecks: string[] = [];
            const inquiries: unknown[] = [];
            const personalEmail = 'lts-form-test@personal.example';
            const educationEmail = 'lts-form-test@education.example';
            const disposableEmail = 'lts-form-test@disposable.example';
            const unexpectedRequests: string[] = [];
            let acceptInquiry: () => void;
            const acceptance = new Promise<void>((resolve) => {
                acceptInquiry = resolve;
            });

            await page.route('https://data.services.jetbrains.com/geo', (route) =>
                route.fulfill({ headers: CORS_HEADERS, json: { code: 'NL', name: 'Nederland' } })
            );
            await page.route('https://account.jetbrains.com/**', (route) => {
                const url = new URL(route.request().url());
                if (url.pathname !== EMAIL_VALIDATION_PATH) {
                    unexpectedRequests.push(url.pathname);
                    return route.abort();
                }
                const email = url.searchParams.get('email');
                emailChecks.push(email);
                return route.fulfill({
                    headers: CORS_HEADERS,
                    json: {
                        isValid: true,
                        isFree: email === personalEmail,
                        isEducational: email === educationEmail,
                        isDisposable: email === disposableEmail,
                    },
                });
            });
            await page.route('https://forms-service.jetbrains.com/**', async (route) => {
                const request = route.request();
                if (request.url() !== FORMS_SERVICE_URL) {
                    unexpectedRequests.push(request.url());
                    await route.abort();
                    return;
                }
                if (request.method() === 'OPTIONS') {
                    await route.fulfill({ status: 204, headers: CORS_HEADERS });
                    return;
                }

                inquiries.push(request.postDataJSON());
                if (inquiries.length === 1) {
                    await route.fulfill({
                        headers: CORS_HEADERS,
                        json: { success: false, cause: [{ name: 'form', cause: 'Request rejected' }] },
                    });
                    return;
                }
                if (inquiries.length === 2) {
                    await route.fulfill({
                        status: 503,
                        headers: CORS_HEADERS,
                        json: { success: false, cause: [] },
                    });
                    return;
                }

                await acceptance;
                await route.fulfill({ headers: CORS_HEADERS, json: { success: true } });
            });

            await page.goto(CONTACT_TEAM_URL);
            const form = page.locator(testSelector('wtform'));
            const submit = form.getByRole('button', { name: 'Send request', exact: true });
            const status = page.getByRole('main').getByRole('status');
            const emailField = form.getByLabel('Email address *', { exact: true });
            const country = form.getByLabel('Country/Region *');
            const components = form.getByLabel('Components and versions (optional)');
            await expect(form.getByRole('checkbox')).toHaveCount(0);
            const privacyNotice = form.locator(testSelector('privacy-notice'));
            await expect(privacyNotice).toContainText('This inquiry uses the');
            await expect(privacyNotice.getByRole('link', { name: 'JetBrains Privacy Notice' })).toBeVisible();
            await expect(country).toHaveValue('Netherlands');
            expect(await lts.expectNoOverflow()).toBe(true);
            await submit.click();
            const firstName = form.getByLabel('First name *', { exact: true });
            await expect(firstName).toHaveAttribute('aria-invalid', 'true');
            await expect(form.getByText('This field is required').first()).toBeVisible();
            await expect(status).toHaveCount(0);
            await firstName.fill(' Test ');
            await form.getByLabel('Last name *').fill('Inquiry');
            await emailField.fill('invalid-email');
            const company = form.getByLabel('Company *', { exact: true });
            await company.fill('Example Company');
            const role = form.getByLabel('Role *');
            await role.focus();
            await expect(company).toHaveAttribute('aria-invalid', 'false');
            await role.selectOption('Individual Contributor');
            await expect(form.locator('[data-field-name="Role__c"]')).toHaveAttribute('data-field-error', 'false');
            await country.selectOption('Germany');
            const teamSizes = form.getByRole('group', { name: 'Engineering team size *' });
            const option = teamSizes.locator('label').filter({ hasText: /^26-50$/ });
            await option.evaluate((element) => element.scrollIntoView({ block: 'center' }));
            await option.click();
            await expect(teamSizes.getByRole('radio', { name: '26-50' })).toBeChecked();
            await form.getByLabel('What would you like to discuss? (optional)').fill('Upgrade timing');

            await submit.click();
            await expect(form.getByText('E-mail address is not correct')).toBeVisible();
            expect(emailChecks).toEqual([]);

            await emailField.fill(disposableEmail);
            await submit.click();
            await expect(form.getByText('Enter another email address.')).toBeVisible();
            await expect(emailField).toHaveAttribute('aria-invalid', 'true');
            expect(emailChecks).toEqual([disposableEmail]);
            expect(inquiries).toEqual([]);

            await emailField.fill(educationEmail);
            await submit.click();
            await expect(form.getByRole('alert')).toHaveText('Request rejected');
            await expect(emailField).toHaveValue(educationEmail);
            await expect(country).toHaveValue('Germany');
            await expect(status).toHaveCount(0);
            const requiredPayload = {
                formid: 'consent/10118',
                firstName: 'Test',
                lastName: 'Inquiry',
                email: educationEmail,
                company: 'Example Company',
                Role__c: 'Individual Contributor',
                country: 'Germany',
                Number_of_Developers__c: '26-50',
                marketingData: { origin: page.url() },
                mktoPersonNotes: 'Upgrade timing',
                privacyConsent: true,
                privacyConsentType: ['mkt.general.user-intention'],
            };
            expect(inquiries).toEqual([requiredPayload]);

            await components.fill('Kotlin 2.3 and Ktor 3.2');
            await form.getByLabel('Job title (optional)').fill('Platform engineer');
            await emailField.fill(personalEmail);
            const completePayload = {
                ...requiredPayload,
                email: personalEmail,
                title: 'Platform engineer',
                codeReviewTool: 'Kotlin 2.3 and Ktor 3.2',
            };
            await submit.click();
            await expect(form.getByRole('alert')).toHaveText('Something went wrong. Please try again');
            await expect(emailField).toHaveValue(personalEmail);
            await expect(components).toHaveValue('Kotlin 2.3 and Ktor 3.2');
            await expect(status).toHaveCount(0);

            try {
                await submit.click();
                await expect.poll(() => inquiries.length).toBe(3);
                await expect(form.getByRole('button', { name: 'Sending…' })).toBeDisabled();
                await expect(status).toHaveCount(0);
                await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
            } finally {
                acceptInquiry();
            }

            await expect(status).toContainText('Request sent');
            await expect(status).toBeFocused();
            await expect(form).toHaveCount(0);
            await expect(page).toHaveURL(new RegExp(`${CONTACT_TEAM_URL}$`));
            expect(inquiries).toEqual([requiredPayload, completePayload, completePayload]);
            expect(emailChecks).toEqual([disposableEmail, educationEmail, personalEmail, personalEmail]);
            expect(unexpectedRequests).toEqual([]);
        });

        test('opens the newsletter in a new tab and lets readers return to LTS', async ({ page, context }) => {
            const link = lts.newsletter.getByRole('link', { name: 'Track Kotlin security fixes (opens in a new tab)' });

            const [newsletter] = await Promise.all([context.waitForEvent('page'), link.click()]);
            await expect(page).toHaveURL('/lts/');
            await expect(newsletter).toHaveURL('/security-newsletter/');
            await expect(newsletter.getByRole('heading', { level: 1, name: 'Kotlin Security Newsletter' })).toBeVisible();
            await expect(newsletter.getByRole('textbox', { name: 'Email address' })).toBeVisible();

            const resources = newsletter.getByRole('region', { name: 'More Kotlin security resources' });
            await resources.getByRole('link', { name: 'Kotlin Long-Term Security Support' }).click();
            await expect(newsletter).toHaveURL('/lts/');
            await expect(newsletter.getByRole('heading', { level: 1 })).toHaveText('Kotlin Long-Term Security Support');
        });
    });
}

const tencentCaptchaMock = `window.TencentCaptcha = function (siteKey, callback) {
    this.show = () => callback({ ticket: 'test-ticket', randstr: 'test-randstr', appid: siteKey });
};`;
const captchaCases = [
    {
        type: 'reCaptcha v3',
        url: 'https://www.google.com/recaptcha/api.js?**',
        script: "window.grecaptcha = { ready: (done) => done(), execute: async () => 'test-token' };",
        response: { token: 'test-token' },
    },
    {
        type: 'tencent',
        url: 'https://ssl.captcha.qq.com/TCaptcha.js',
        script: tencentCaptchaMock,
        response: { ticket: 'test-ticket', randstr: 'test-randstr', appid: 'test-site-key' },
    },
    {
        type: 'tencent_next',
        url: 'https://turing.captcha.qcloud.com/TJCaptcha.js',
        script: tencentCaptchaMock,
        response: { ticket: 'test-ticket', randstr: 'test-randstr' },
    },
];

// if retry coverage is needed, revisit after the WUI-2110 release ships.
for (const captcha of captchaCases) {
    test(`completes a ${captcha.type} challenge before confirming the contact request`, async ({ page }) => {
        let submissions = 0;
        const assessments: unknown[] = [];

        await page.route('https://data.services.jetbrains.com/geo', (route) =>
            route.fulfill({ headers: CORS_HEADERS, json: { code: 'NL' } })
        );
        await page.route(`https://account.jetbrains.com${EMAIL_VALIDATION_PATH}?**`, (route) =>
            route.fulfill({ headers: CORS_HEADERS, json: { isValid: true } })
        );
        await page.route(captcha.url, (route) =>
            route.fulfill({ contentType: 'application/javascript', body: captcha.script })
        );
        await page.route('https://forms-service.jetbrains.com/**', async (route) => {
            const request = route.request();
            if (request.method() === 'OPTIONS') {
                await route.fulfill({ status: 204, headers: CORS_HEADERS });
                return;
            }
            if (request.url() === FORMS_SERVICE_URL) {
                submissions += 1;
                await route.fulfill({
                    status: 429,
                    headers: CORS_HEADERS,
                    json: {
                        success: false,
                        assessment: {
                            assessmentType: captcha.type,
                            requestId: 'test-request',
                            captchaDetails: { siteKey: 'test-site-key' },
                        },
                    },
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

        await page.goto(CONTACT_TEAM_URL);
        const form = page.locator(testSelector('wtform'));
        await form.getByLabel('First name *', { exact: true }).fill('Test');
        await form.getByLabel('Last name *', { exact: true }).fill('Inquiry');
        await form.getByLabel('Email address *', { exact: true }).fill('lts-form-test@company.example');
        await form.getByLabel('Company *', { exact: true }).fill('Example Company');
        await form.getByLabel('Role *').selectOption('Manager');
        await form.getByLabel('Country/Region *').selectOption('Germany');
        const teamSize = form.getByRole('radio', { name: '26-50' });
        await teamSize.press('Space');
        await expect(teamSize).toBeChecked();

        const submit = form.getByRole('button', { name: 'Send request', exact: true });
        await submit.press('Enter');
        await expect(page.getByRole('main').getByRole('status')).toContainText('Request sent');
        expect(submissions).toBe(1);
        expect(assessments).toEqual([
            {
                requestId: 'test-request',
                assessmentResponse: { ...captcha.response, type: captcha.type },
            },
        ]);
    });
}

test('keeps the landing page cards and FAQ answers available without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce', baseURL });
    const page = await context.newPage();
    await page.goto(LTS_URL);
    const lts = new LtsPage(page);
    await expect(lts.benefits.getByRole('heading', { level: 3 })).toHaveText([
        'Public support (free)',
        'Paid Kotlin LTS',
    ]);
    await expect(lts.coverage.getByRole('listitem')).toHaveCount(5);
    for (const card of [
        ...(await lts.coverage.getByRole('listitem').all()),
    ]) {
        await expect(card).toBeVisible();
    }
    await expect(lts.faq.getByRole('heading', { level: 3 })).toHaveCount(8);
    await expect(lts.faq.getByRole('button')).toHaveCount(0);
    await expect(lts.faq.getByRole('link', { name: 'Read the public support policy' })).toBeVisible();
    await context.close();
});

test('keeps the LTS contact form disabled without JavaScript', async ({
    browser,
    baseURL,
}) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto(CONTACT_TEAM_URL);
    await expect(page.getByRole('main').getByRole('textbox').first()).toBeDisabled();
    await expect(page.getByRole('main').getByRole('button', { name: /Send|Submit/ })).toBeDisabled();
    await context.close();
});
