import { expect, test } from '@playwright/test';

import { checkFullPageScreenshot } from '../utils';

const TERMS_URL = '/community/kotlin-ambassador-terms/';

const SECTION_HEADINGS = [
    '1. Eligibility',
    '2. How You Join',
    '3. Duration and Renewal',
    '4. Participation is Voluntary',
    '5. What You Get',
    '6. What We Ask of You',
    '7. Using the Ambassador Badge and Title',
    '8. Your Content and Ours',
    '9. Leaving and Removal',
    '10. Confidentiality',
    '11. No Exclusivity',
    '12. Liability and Indemnity',
    '13. General Provisions'
];

const SUBSECTION_HEADINGS = [
    '6.1 Staying Active',
    '6.2 Being Authentic',
    '6.3 Disclosure',
    '6.4 Code of Conduct',
    '8.1 Your Content',
    '8.2 What You Confirm',
    '8.3 Feedback',
    '8.4 Our Content',
    '9.1 Leaving the Program',
    '9.2 Removal by Us',
    '9.3 What Happens When Participation Ends',
    '13.1 Amendments',
    '13.2 Personal Data',
    '13.3 Governing Law and Disputes',
    '13.4 Severability and No Waiver',
    '13.5 No Assignment',
    '13.6 Contact'
];

test.describe('Kotlin Ambassador terms page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(TERMS_URL);
    });

    test('is hidden from search engines', async ({ page }) => {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            'href',
            /\/community\/kotlin-ambassador-terms\/$/
        );
    });

    test('has the correct title and og image', async ({ page }) => {
        await expect(page).toHaveTitle('Kotlin Ambassador Program Terms');

        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
            'content',
            /\/assets\/images\/open-graph\/ambassadors\.jpg$/
        );
    });

    test('renders the document title and version line', async ({ page }) => {
        const content = page.getByTestId('kotlin-ambassador-terms-content');

        await expect(content.locator('h1')).toHaveText('Kotlin Ambassador Program Terms');
        await expect(content.locator('h1 + p')).toHaveText('Version 1.0 | Effective: 1 December 2026');
    });

    test('renders every section of the program doc', async ({ page }) => {
        const content = page.getByTestId('kotlin-ambassador-terms-content');

        for (const heading of SECTION_HEADINGS) {
            await expect(content.locator('h2', { hasText: heading })).toHaveCount(1);
        }

        for (const heading of SUBSECTION_HEADINGS) {
            await expect(content.locator('h3', { hasText: heading })).toHaveCount(1);
        }
    });

    test('links to the brand, privacy and contact destinations directly', async ({ page }) => {
        const content = page.getByTestId('kotlin-ambassador-terms-content');

        // `exact` is required: without it the substring 'brand guidelines' also matches
        // the 'Kotlin Brand guidelines' link and the locator resolves to two elements.
        await expect(content.getByRole('link', { name: 'Kotlin Brand guidelines', exact: true })).toHaveAttribute(
            'href',
            '/docs/kotlin-brand-assets.html'
        );
        await expect(content.getByRole('link', { name: 'brand guidelines', exact: true })).toHaveAttribute(
            'href',
            'https://www.jetbrains.com/company/brand/'
        );
        await expect(
            content.getByRole('link', { name: 'jetbrains.com/legal/docs/privacy/privacy/' })
        ).toHaveAttribute('href', 'https://www.jetbrains.com/legal/docs/privacy/privacy/');
        await expect(content.getByRole('link', { name: 'kotlin.ambassadors@jetbrains.com' })).toHaveAttribute(
            'href',
            'mailto:kotlin.ambassadors@jetbrains.com'
        );

        // The Google Docs export wraps every link in a google.com/url redirect; none must survive.
        await expect(page.locator('a[href*="google.com"]')).toHaveCount(0);
    });

    test('check full page', async ({ page }) => {
        await checkFullPageScreenshot(page, {});
    });
});
