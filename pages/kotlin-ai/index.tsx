import React from 'react';
import cn from 'classnames';
import { LandingLayout } from '@/components/landing-layout/landing-layout';
import { Hero } from '@/blocks/kotlin-ai/hero/hero';
import { Benefits } from '@/blocks/kotlin-ai/benefits/benefits';
import { Playground } from '@/blocks/kotlin-ai/playground/playground';
import { Faq } from '@/blocks/kotlin-ai/faq/faq';
import { Cta } from '@/blocks/kotlin-ai/cta/cta';

import styles from './index.module.css';

export const KOTLIN_AI_TITLE = 'Kotlin + AI';
export const KOTLIN_AI_URL = '/kotlin-ai/';

function Index() {
    return (
        <LandingLayout
            title="Kotlin + AI. Write less code. Get more done."
            description="Kotlin is concise, type-safe, and multiplatform — so AI coding agents read it, generate it, and refactor it with confidence."
            theme="light"
            hideTopMenu
            currentTitle={KOTLIN_AI_TITLE}
            currentUrl={KOTLIN_AI_URL}
            dataTestId={'kotlin-ai-page'}
        >
            <div className={styles.wrapper}>
                <div className={cn('ktl-layout-v2', 'ktl-layout--center')}>
                    <Hero />
                    <Benefits />
                    <Playground />
                    <Faq />
                    <Cta />
                </div>
            </div>
        </LandingLayout>
    );
}

export default Index;
