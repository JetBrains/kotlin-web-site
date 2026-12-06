import React, { FC } from 'react';
import { ColumnedFaq, ColumnedFaqItem } from '@/components/columned-faq/columned-faq';

import styles from './faq.module.css';

export const FAQ_ITEMS: ColumnedFaqItem[] = [
    {
        question: 'Do AI coding assistants support Kotlin?',
        answer: 'Yes. Kotlin is a first-class language in JetBrains AI Assistant, and major agents such as GitHub Copilot, Claude Code, and Cursor work with Kotlin out of the box.',
    },
    {
        question: 'Why does type safety help AI-generated code?',
        answer: 'The compiler verifies what the agent writes. When the generated code is wrong, Kotlin reports it before the code runs, so the agent can fix its own output.',
    },
    {
        question: 'Can I use Kotlin with AI on Android and server projects?',
        answer: 'Yes. Kotlin is the recommended language for Android, and a leading choice for server-side development. The same knowledge and the same agents apply to both.',
    },
    {
        question: 'Where do I start?',
        answer: 'Try Kotlin in the browser, or add the Kotlin plugin to IntelliJ IDEA or Android Studio.',
    },
];

export const Faq: FC = () => (
    <section className={styles.wrapper} data-testid="kotlin-ai-faq" id="faq">
        <ColumnedFaq title="FAQ" items={FAQ_ITEMS} />
    </section>
);
