import React, { FC, useEffect, useRef, useState } from 'react';
import cn from 'classnames';
import { Button } from '@rescui/button';
import { ExternalOutlineIcon, PlayIcon } from '@rescui/icons';
import { useTextStyles } from '@rescui/typography';
import { generateCrosslink } from 'kotlin-playground/dist/crosslink';
import { trackEvent } from '@/utils/event-logger';

import codeSample from './code-sample.md';
import styles from './playground.module.css';

const TARGET_PLATFORM = 'java';

const PLAYGROUND_ATTRIBUTES: Record<string, string> = {
    'data-target-platform': TARGET_PLATFORM,
    'data-crosslink': 'disabled',
    'folded-button': 'false',
    'auto-indent': 'false',
};

export const Playground: FC = () => {
    const textCn = useTextStyles();
    const codeRef = useRef<HTMLElement>(null);
    const [instance, setInstance] = useState(null);

    useEffect(() => {
        let isUnmounted = false;

        import('kotlin-playground').then(({ default: playground }) => {
            if (!isUnmounted && codeRef.current) playground(codeRef.current, { getInstance: setInstance });
        });

        return () => {
            isUnmounted = true;
        };
    }, []);

    const handleRun = () => {
        trackEvent({ eventCategory: 'kotlin-playground', eventAction: 'Playground Run', eventLabel: 'kotlin-ai' });
        instance?.execute();
    };

    const handleOpenInPlayground = () => {
        trackEvent({ eventCategory: 'kotlin-playground', eventAction: 'Playground Open', eventLabel: 'kotlin-ai' });
        const code = instance?.getCode() ?? codeSample;
        window.open(generateCrosslink(code, { targetPlatform: TARGET_PLATFORM }), '_blank', 'noopener');
    };

    return (
        <section className={styles.wrapper} data-testid="kotlin-ai-playground" id="playground">
            <div className={styles.header}>
                <h2 className={cn(styles.title, textCn('rs-h1'))}>Ask an agent to write Kotlin.</h2>
                <div className={styles.controls}>
                    <Button
                        mode="outline"
                        size="m"
                        icon={<ExternalOutlineIcon />}
                        onClick={handleOpenInPlayground}
                        data-testid="kotlin-ai-playground-open"
                    >
                        Open in Playground
                    </Button>
                    <Button
                        mode="rock"
                        size="m"
                        icon={<PlayIcon />}
                        onClick={handleRun}
                        disabled={!instance}
                        data-testid="kotlin-ai-playground-run"
                    >
                        Run
                    </Button>
                </div>
            </div>
            <div className={styles.editor} data-testid="kotlin-ai-playground-editor">
                <code ref={codeRef} {...PLAYGROUND_ATTRIBUTES}>
                    {codeSample}
                </code>
            </div>
        </section>
    );
};
