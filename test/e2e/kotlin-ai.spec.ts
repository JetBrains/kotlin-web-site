import { expect, test } from '@playwright/test';
import { KotlinAiPage } from '../page/kotlin-ai-page';
import { FAQ_ITEMS } from '../../blocks/kotlin-ai/faq/faq';
import { DOCS_URL, GETTING_STARTED_URL, TRY_KOTLIN_URL } from '../../blocks/kotlin-ai/constants';

const PLAYGROUND_API = 'https://api.kotlinlang.org/**';
const MOCK_VERSION = '2.0.0';
const MOCK_OUTPUT = 'Kotlin 2.0.0 is ready to try';

const SECTION_ORDER = ['kotlin-ai-hero', 'kotlin-ai-benefits', 'kotlin-ai-playground', 'kotlin-ai-faq', 'kotlin-ai-cta'];

test.describe('Kotlin + AI page', () => {
    let kotlinAi: KotlinAiPage;

    test.beforeEach(async ({ page }) => {
        await page.route(PLAYGROUND_API, (route) => {
            const url = route.request().url();

            if (url.endsWith('/versions')) {
                return route.fulfill({ json: [{ version: MOCK_VERSION, latestStable: true }] });
            }

            if (url.endsWith('/compiler/run')) {
                return route.fulfill({
                    json: { errors: {}, exception: null, text: `<outStream>${MOCK_OUTPUT}\n</outStream>` },
                });
            }

            return route.fulfill({ json: {} });
        });

        kotlinAi = new KotlinAiPage(page);
        await kotlinAi.init();
    });

    test('renders every section in order with one h1', async () => {
        const rendered = await kotlinAi.sections.evaluateAll((nodes: HTMLElement[]) =>
            nodes.map((node) => node.dataset.testid)
        );
        expect(rendered).toEqual(SECTION_ORDER);

        await expect(kotlinAi.layout.locator('h1')).toHaveCount(1);
        await expect(kotlinAi.heroTitle).toBeVisible();
    });

    test('hero buttons lead to the playground and the docs', async () => {
        const tryKotlin = kotlinAi.hero.getByRole('link', { name: 'Try Kotlin' });
        await expect(tryKotlin).toHaveAttribute('href', TRY_KOTLIN_URL);

        const readDocs = kotlinAi.hero.getByRole('link', { name: 'Read the docs' });
        await expect(readDocs).toHaveAttribute('href', DOCS_URL);
        await expect(readDocs).not.toHaveAttribute('target', '_blank');
    });

    test('benefits show three points', async () => {
        await expect(kotlinAi.benefitCards).toHaveCount(3);
        await expect(kotlinAi.benefitCards.getByRole('heading', { level: 3 })).toHaveText([
            'Concise by design',
            'Type-safe feedback loop',
            'One language, many platforms',
        ]);
    });

    test('playground runs the sample', async ({ page }) => {
        await expect(kotlinAi.playgroundEditor.locator('.CodeMirror')).toBeVisible();
        await expect(kotlinAi.playgroundEditor).toContainText('data class Release');
        await expect(kotlinAi.playgroundRun).toBeEnabled();

        const runRequest = page.waitForRequest((request) => request.url().endsWith('/compiler/run'));
        await kotlinAi.playgroundRun.click();

        expect((await runRequest).postData()).toContain('fun describe(release: Release)');
        await expect(kotlinAi.playgroundEditor.locator('.standard-output')).toHaveText(MOCK_OUTPUT);

        const event = await page.evaluate(() =>
            window.dataLayer.find((entry) => entry.eventAction === 'Playground Run')
        );
        expect(event).toMatchObject({ event: 'GAEvent', eventCategory: 'kotlin-playground', eventLabel: 'kotlin-ai' });
    });

    test('open in playground opens the sample in a new tab', async () => {
        await expect(kotlinAi.playgroundRun).toBeEnabled();

        await kotlinAi.page.evaluate(() => {
            window.open = (...args) => {
                (window as any).openedWith = args;
                return null;
            };
        });

        await kotlinAi.playgroundOpen.click();

        const [url, target] = await kotlinAi.page.evaluate(() => (window as any).openedWith);
        expect(url).toMatch(/^https:\/\/play\.kotlinlang\.org\//);
        expect(target).toBe('_blank');

        const event = await kotlinAi.page.evaluate(() =>
            window.dataLayer.find((entry) => entry.eventAction === 'Playground Open')
        );
        expect(event).toMatchObject({ event: 'GAEvent', eventCategory: 'kotlin-playground', eventLabel: 'kotlin-ai' });
    });

    test('FAQ opens one answer at a time', async () => {
        await expect(kotlinAi.faqButtons).toHaveCount(FAQ_ITEMS.length);
        await expect(kotlinAi.faqAnswers.first()).toBeHidden();

        await kotlinAi.faqButtons.first().click();
        await expect(kotlinAi.faqAnswers.first()).toBeVisible();

        await kotlinAi.faqButtons.nth(1).click();
        await expect(kotlinAi.faqAnswers.nth(1)).toBeVisible();
        await expect(kotlinAi.faqAnswers.first()).toBeHidden();
    });

    test('FAQ structured data matches the questions', async () => {
        const schemas = await kotlinAi.faqSchema.evaluateAll((nodes) =>
            nodes.map((node) => JSON.parse(node.textContent))
        );
        const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');

        expect(faq.mainEntity.map((entity) => entity.name)).toEqual(FAQ_ITEMS.map((item) => item.question));
    });

    test('CTA leads to getting started', async () => {
        const button = kotlinAi.cta.getByRole('link', { name: 'Get started' });
        await expect(button).toHaveAttribute('href', GETTING_STARTED_URL);
        await expect(button).not.toHaveAttribute('target', '_blank');
    });

    test('page metadata is set for search and sharing', async ({ page }) => {
        const title = await page.title();

        expect(title).toContain('Kotlin + AI');
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/kotlin-ai\/$/);
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
        await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /\S/);
    });
});
