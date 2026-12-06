import React, { FC } from 'react';
import cn from 'classnames';
import { useTextStyles } from '@rescui/typography';

import styles from './benefits.module.css';

const BENEFITS = [
    {
        title: 'Concise by design',
        text: 'Kotlin expresses a lot in a few lines. Less boilerplate means less text for an agent to read, and fewer places for errors to hide.',
    },
    {
        title: 'Type-safe feedback loop',
        text: 'The compiler checks what the agent writes. Types, nullability, and data classes give the agent immediate, machine-readable feedback — wrong code does not ship.',
    },
    {
        title: 'One language, many platforms',
        text: 'The same Kotlin works on the server, Android, iOS, desktop, and web. The agent learns one language, and your code goes everywhere.',
    },
];

export const Benefits: FC = () => {
    const textCn = useTextStyles();

    return (
        <section className={styles.wrapper} data-testid="kotlin-ai-benefits" id="benefits">
            <h2 className={cn(styles.title, textCn('rs-h1'))}>Why Kotlin works with&nbsp;AI</h2>
            <div className={styles.grid}>
                {BENEFITS.map((item) => (
                    <div className={styles.card} key={item.title} data-testid="kotlin-ai-benefits-card">
                        <h3 className={cn(styles.cardTitle, textCn('rs-h3'))}>{item.title}</h3>
                        <p className={cn(styles.cardText, textCn('rs-text-1', { hardness: 'hard' }))}>{item.text}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};
