import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class KotlinAiPage implements BasePage {
    readonly page: Page;
    readonly layout: Locator;
    readonly sections: Locator;
    readonly hero: Locator;
    readonly heroTitle: Locator;
    readonly benefitCards: Locator;
    readonly playground: Locator;
    readonly playgroundEditor: Locator;
    readonly playgroundRun: Locator;
    readonly playgroundOpen: Locator;
    readonly faqBlock: Locator;
    readonly faqButtons: Locator;
    readonly faqAnswers: Locator;
    readonly faqSchema: Locator;
    readonly cta: Locator;

    constructor(page: Page) {
        this.page = page;

        this.layout = page.getByTestId('kotlin-ai-page');
        this.sections = this.layout.locator('section[data-testid]');

        this.hero = page.getByTestId('kotlin-ai-hero');
        this.heroTitle = page.getByTestId('kotlin-ai-hero-title');

        this.benefitCards = page.getByTestId('kotlin-ai-benefits-card');

        this.playground = page.getByTestId('kotlin-ai-playground');
        this.playgroundEditor = page.getByTestId('kotlin-ai-playground-editor');
        this.playgroundRun = page.getByTestId('kotlin-ai-playground-run');
        this.playgroundOpen = page.getByTestId('kotlin-ai-playground-open');

        this.faqBlock = page.getByTestId('kotlin-ai-faq');
        this.faqButtons = this.faqBlock.locator('[data-rs-internal=collapse__button]');
        this.faqAnswers = this.faqBlock.locator('[data-rs-internal=collapse__content]');
        this.faqSchema = page.locator('script[type="application/ld+json"]');

        this.cta = page.getByTestId('kotlin-ai-cta');
    }

    async init() {
        await this.page.goto('/kotlin-ai/');

        await Promise.all([this.layout.waitFor(), this.page.locator('html.hydrated').waitFor()]);
    }
}
