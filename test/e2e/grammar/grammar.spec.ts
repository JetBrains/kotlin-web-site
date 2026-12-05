import { expect, test } from '@playwright/test';
import { GrammarPage } from './page';
import { checkScreenshot, onlyIn } from '../../utils';
import { MICRO_ANIMATION_TIMEOUT_LONG } from '../visual-constants';

test.describe('Grammar: support', () => {
    test('Should redirect from .html to clean URL', async ({ page }) => {
        onlyIn(['live'], 'Redirects are part of the live site');
        await page.goto('/docs/reference/grammar.html');

        await expect(page).toHaveURL('/grammar/');

        const redirected = new GrammarPage(page);
        await expect(redirected.layout).toBeVisible();
    });

    test('Should redirect from nested URL', async ({ page }) => {
        onlyIn(['live'], 'Redirects are part of the live site');
        await page.goto('/docs/reference/grammar/');

        await expect(page).toHaveURL('/grammar/');

        const redirected = new GrammarPage(page);
        await expect(redirected.layout).toBeVisible();
    });
})

test.describe('Grammar: content', () => {
    let grammar: GrammarPage;

    test.beforeEach(async ({ page }) => {
        grammar = new GrammarPage(page);
        await grammar.init();
    });

    test('Should render grammar page with title', async () => {
        await expect(grammar.layout).toBeVisible();
        await expect(grammar.title).toBeVisible();
    });

    test('Should have grammar items', async () => {
        const itemsCount = await grammar.items.count();
        expect(itemsCount).toBeGreaterThan(10);
    });

    test('Should have declarations with valid ids', async () => {
        const declarationsCount = await grammar.declarations.count();
        expect(declarationsCount).toBeGreaterThan(10);

        // Check that known declarations exist with correct ids
        await expect(grammar.getDeclarationById('kotlinFile')).toBeVisible();
        await expect(grammar.getDeclarationById('script')).toBeVisible();
        await expect(grammar.getDeclarationById('classDeclaration')).toBeVisible();
    });

    test('Should navigate to declaration via direct anchor URL', async () => {
        await grammar.gotoHash('kotlinFile');

        const declaration = grammar.getDeclarationById('kotlinFile');
        await expect(declaration).toBeInViewport();
    });

    test('Should navigate when clicking identifier link', async () => {
        // Find and click on an identifier link
        const identifierLink = grammar.getIdentifierLink('shebangLine');
        await identifierLink.click();

        // Wait for smooth scroll animation
        await grammar.page.waitForTimeout(MICRO_ANIMATION_TIMEOUT_LONG);

        // Check URL contains the hash
        expect(grammar.page.url()).toContain('#shebangLine');

        // Check the target declaration is in viewport
        await expect(grammar.getDeclarationById('shebangLine')).toBeInViewport();
    });

    test('Should have working usages links', async () => {
        // Navigate to a declaration that has "used by" links
        await grammar.gotoHash('shebangLine');

        // Find the "used by" section and click a link
        const usagesLink = grammar.layout.locator('.grammar-declaration-usedby a').first();
        await expect(usagesLink).toBeVisible();

        const linkText = await usagesLink.textContent();
        await usagesLink.click();

        // Wait for smooth scroll
        await grammar.page.waitForTimeout(MICRO_ANIMATION_TIMEOUT_LONG);

        // Verify navigation happened
        expect(grammar.page.url()).toContain(`#${linkText}`);
    });

    test('Should rebase relative URLs correctly', async () => {
        // External links should have full URL (GitHub spec repo)
        const externalLink = grammar.layout.locator('a[href*="github.com/Kotlin/kotlin-spec"]').first();
        await expect(externalLink).toBeVisible();
        const externalHref = await externalLink.getAttribute('href');
        expect(externalHref).toContain('https://github.com/Kotlin/kotlin-spec');

        // Relative docs links should point to /docs/ path
        const docsLink = grammar.layout.locator('a[href*="packages.html"]').first();
        await expect(docsLink).toBeVisible();
        const docsHref = await docsLink.getAttribute('href');
        expect(docsHref).toMatch('/docs/reference/packages.html');
    });

    test('Should render links with Inline Attribute List (target="_blank")', async () => {
        // Links to external resources should have target="_blank" from IAL syntax
        const externalLink = grammar.layout.locator('a[href*="github.com/Kotlin/kotlin-spec"][target="_blank"]').first();
        await expect(externalLink).toBeVisible();
    });

    test('Should apply DEFAULT_OPTIONS overrides for markdown elements', async () => {
        // Check h2 has typography class
        const h2Element = grammar.layout.locator('h2').first();
        await expect(h2Element).toBeVisible();
        const h2Class = await h2Element.getAttribute('class');
        expect(h2Class).toContain('rs-h2');

        // Check h3 has typography class
        const h3Element = grammar.layout.locator('h3').first();
        await expect(h3Element).toBeVisible();
        const h3Class = await h3Element.getAttribute('class');
        expect(h3Class).toContain('rs-h3');
    });

    test('Should render grammar item properly on desktop', async () => {
        // Find the kotlinFile grammar item (stable, unlikely to change)
        const grammarItem = grammar.items.filter({
            has: grammar.page.locator('#kotlinFile')
        }).first();

        await expect(grammarItem).toBeVisible();
        await checkScreenshot(grammarItem);
    });

    test('Should render declaration with usages properly on desktop', async () => {
        // shebangLine has "used by" section
        const declaration = grammar.declarations.filter({
            has: grammar.page.locator('#shebangLine')
        }).first();

        await expect(declaration).toBeVisible();
        await checkScreenshot(declaration);
    });
});
