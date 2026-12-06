import React, { FC } from 'react';
import cn from 'classnames';
import { Button } from '@rescui/button';
import { useTextStyles } from '@rescui/typography';
import { useMS } from '@jetbrains/kotlin-web-site-ui/out/components/breakpoints-v2';
import { GETTING_STARTED_URL } from '@/blocks/kotlin-ai/constants';

import styles from './cta.module.css';

export const Cta: FC = () => {
    const textCn = useTextStyles();
    const buttonSize = useMS() ? 'm' : 'l';

    return (
        <section className={styles.wrapper} data-testid="kotlin-ai-cta" id="cta">
            <div className={styles.card}>
                <h2 className={cn(styles.title, textCn('rs-h1'))}>Try Kotlin with your agent today.</h2>
                <Button
                    href={GETTING_STARTED_URL}
                    mode="rock"
                    size={buttonSize}
                    className={styles.button}
                    data-testid="kotlin-ai-cta-button"
                >
                    Get started
                </Button>
            </div>
        </section>
    );
};
