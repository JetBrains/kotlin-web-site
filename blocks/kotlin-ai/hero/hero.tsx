import React, { FC } from 'react';
import cn from 'classnames';
import { Button } from '@rescui/button';
import { useTextStyles } from '@rescui/typography';
import { useMS } from '@jetbrains/kotlin-web-site-ui/out/components/breakpoints-v2';
import { DOCS_URL, TRY_KOTLIN_URL } from '@/blocks/kotlin-ai/constants';

import styles from './hero.module.css';

export const Hero: FC = () => {
    const textCn = useTextStyles();
    const buttonSize = useMS() ? 'm' : 'l';

    return (
        <section className={styles.wrapper} data-testid="kotlin-ai-hero" id="hero">
            <h1 className={cn(styles.title, textCn('rs-super-hero'))} data-testid="kotlin-ai-hero-title">
                Kotlin + AI. Write less code. Get more&nbsp;done.
            </h1>
            <p className={cn(styles.lead, textCn('rs-subtitle-1'))}>
                Kotlin is concise, type-safe, and multiplatform — so AI coding agents read it, generate it, and
                refactor it with&nbsp;confidence.
            </p>
            <div className={styles.actions}>
                <Button href={TRY_KOTLIN_URL} mode="rock" size={buttonSize} className={styles.button}>
                    Try Kotlin
                </Button>
                <Button href={DOCS_URL} mode="outline" size={buttonSize} className={styles.button}>
                    Read the docs
                </Button>
            </div>
        </section>
    );
};
