import cn from 'classnames';

import { useTextStyles } from '@rescui/typography';
import { Markdown } from '@/utils/mdToHtml';

import styles from './terms.module.css';

import termsContent from './terms.md';

// The terms sections are numbered ("1. Eligibility", "13.4 Severability and No Waiver"):
// strip the leading number, so anchor ids read "eligibility" / "severability-and-no-waiver".
function stripHeadingNumber(input: string, defaultFn: (input: string) => string): string {
    return defaultFn(input.replace(/^\d+(?:\.\d+)*\.?\s+/, ''));
}

export function Terms() {
    const textCn = useTextStyles();

    return (
        <section
            className={cn(
                'ktl-layout-v2 ktl-layout--center',
                styles.section,
                textCn('rs-text-2', { paragraphOffsetAuto: true }),
            )}
            data-testid="kotlin-ambassador-terms-content"
        >
            <Markdown
                options={{
                    forceBlock: true,
                    slugify: stripHeadingNumber,
                    overrides: {
                        h1: { props: { className: textCn('rs-h2') } },
                        h2: { props: { className: textCn('rs-h3') } },
                        h3: { props: { className: textCn('rs-h4') } },
                        ul: { props: { className: textCn('rs-ul', { offsetItems: 4 }) } },
                    },
                }}
            >
                {termsContent}
            </Markdown>
        </section>
    );
}
