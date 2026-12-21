import React, { FC, ReactNode } from 'react';
import Head from 'next/head';
import cn from 'classnames';
import { useTextStyles } from '@rescui/typography';

import { LandingLayout } from '@/components/landing-layout/landing-layout';
import { KOTLIN_LTS_TITLE, LTS_URL } from '../constants';
import { LTS_TOP_MENU } from '../navigation';
import shared from '../lts.module.css';
import styles from './forms.module.css';

type FormLayoutProps = {
    title: string;
    eyebrow?: string;
    intro?: string;
    children: ReactNode;
};

export const FormLayout: FC<FormLayoutProps> = ({ title, eyebrow, intro, children }) => {
    const textCn = useTextStyles();

    return (
        <LandingLayout
            title={`${title} | Kotlin LTS`}
            theme="light"
            footerTheme="light"
            currentTitle={KOTLIN_LTS_TITLE}
            currentUrl={LTS_URL}
            {...LTS_TOP_MENU}
        >
            <Head>
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <main className="ktl-layout-to-2">
                <section className={cn(shared.section, shared.light)} aria-labelledby="lts-form-title">
                    <div className={cn('ktl-layout', 'ktl-layout--center')}>
                        <div>
                            {eyebrow && <p className={cn(textCn('rs-text-2'), shared.eyebrow)}>{eyebrow}</p>}
                            <h1 id="lts-form-title" className={cn(textCn('rs-h1'), shared.title)}>
                                {title}
                            </h1>
                            {intro && <p className={cn(textCn('rs-text-1', { hardness: 'average' }), shared.lead)}>{intro}</p>}
                            <div className={styles.formContent}>
                                <noscript>Enable JavaScript to use this form.</noscript>
                                {children}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </LandingLayout>
    );
};
