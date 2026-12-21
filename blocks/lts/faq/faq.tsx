import React, { FC, ReactNode, useEffect, useRef } from 'react';
import cn from 'classnames';
import { Collapse } from '@rescui/collapse';
import { useTextStyles } from '@rescui/typography';

import { PUBLIC_SUPPORT_URL, SECTION_IDS } from '../constants';
import shared from '../lts.module.css';
import styles from './faq.module.css';

type FaqItem = {
    question: string;
    answer: ReactNode;
    blockers?: string[];
    followUp?: string;
};

const OPENED_CLASS_NAME = 'lts-faq-opened';

// Provisional answers and the outstanding owner decisions are recorded in ../REVIEW.md.
const FAQ_ITEMS: FaqItem[] = [
    {
        question: 'What does paid support add to public Kotlin security support?',
        answer: (
            <>
                Public security support covers the Kotlin standard library for the JVM under the published policy. Paid
                support covers{' '}
                <a className={styles.inlineLink} href={`#${SECTION_IDS.coverage}`}>
                    a broader range of Kotlin components
                </a>{' '}
                and offers a support window agreed with your team, including support beyond the public window. It also
                includes private patch delivery, direct communication, and security advisories with guidance and
                workarounds.
            </>
        ),
    },
    {
        question: 'When should we consider paid Kotlin LTS?',
        answer: 'Consider paid Kotlin LTS if you need to keep your current Kotlin version in production and continue receiving fixes while you prepare for an upgrade.',
        blockers: [
            'Gradle and plugin compatibility',
            'Certification and audit requirements',
            'Regression testing',
            'Release freezes',
            'Distributed or hard-to-update deployments',
        ],
    },
    {
        question: 'Which components, platforms, and release lines are covered?',
        answer: 'Paid support covers Kotlin for all targets, including the compiler, compiler plugins, and standard library. It also covers Ktor, Exposed, Compose Multiplatform, and kotlinx libraries such as coroutines and serialization. We work with your team to confirm which components, platforms, and release lines your subscription covers and for how long.',
    },
    {
        question: 'Can I stay on my exact version?',
        answer: 'Yes. You can request security fixes for the specific version you use. Share your current versions and upgrade constraints with the team so we can agree the scope and provide a quote for your requirements.',
    },
    {
        question: 'How do we receive patches, and what testing is still needed?',
        answer: 'We deliver patches through a private subscriber repository. Patch builds pass through JetBrains’ full testing pipeline before delivery. Your team integrates the patched dependency and remains responsible for application testing, approval, and deployment.',
    },
    {
        question: 'Which security issues qualify, and what timelines apply?',
        answer: 'Fixes for newly disclosed CVEs are eligible for backporting from newer releases to the components and versions covered by your subscription. We’ll agree with your team on delivery timelines based on the issue and your support scope.',
        followUp:
            'If a specific performance issue or another bug is affecting your team, you can also ask us whether a fix can be included in your support scope.',
    },
    {
        question: 'What happens after I contact the team?',
        answer: 'We’ll review your components, versions, upgrade constraints, and support requirements together. The initial conversation helps establish which update options are available and whether paid support fits your needs.',
    },
    {
        question: 'How is the subscription priced?',
        answer: 'Pricing depends on the components in your Kotlin stack, the versions you need to support, and your required support window. Contact the team to discuss your requirements and receive a tailored quote.',
    },
];

const FaqAnswer: FC<{ item: FaqItem; showPublicSupportLink: boolean; id?: string }> = ({
    item: { answer, blockers, followUp },
    showPublicSupportLink,
    id,
}) => {
    const textCn = useTextStyles();

    return (
        <div id={id} className={cn(textCn('rs-text-2', { hardness: 'average' }), styles.answer)}>
            <p>{answer}</p>
            {followUp && <p>{followUp}</p>}
            {blockers && (
                <>
                    <p>
                        <strong>Common upgrade blockers</strong>
                    </p>
                    <ul>
                        {blockers.map((blocker) => (
                            <li key={blocker}>{blocker}</li>
                        ))}
                    </ul>
                </>
            )}
            {showPublicSupportLink && (
                <a className={textCn('rs-link')} href={PUBLIC_SUPPORT_URL}>
                    Read the public support policy
                </a>
            )}
        </div>
    );
};

export const Faq: FC = () => {
    const textCn = useTextStyles();
    const questionsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const questions = questionsRef.current;
        if (!questions) return;

        // Use Collapse's opened class to expose its state on the trigger for screen readers.
        const syncTrigger = (item: Element) => {
            const trigger = item.querySelector(':scope > button');
            trigger?.setAttribute('aria-expanded', String(item.classList.contains(OPENED_CLASS_NAME)));
        };
        const observer = new MutationObserver((changes) => {
            for (const { target } of changes) syncTrigger(target as Element);
        });

        for (const item of questions.children) {
            const answer = item.querySelector(`.${styles.answer}`);
            if (answer) item.querySelector(':scope > button')?.setAttribute('aria-controls', answer.id);
            syncTrigger(item);
            observer.observe(item, { attributes: true, attributeFilter: ['class'] });
        }

        return () => observer.disconnect();
    }, []);

    return (
        <section
            id={SECTION_IDS.faq}
            className={cn(shared.section, shared.light, styles.section)}
            aria-labelledby="lts-faq-title"
            data-testid="lts-faq"
        >
            <div className="ktl-layout ktl-layout--center">
                <h2 id="lts-faq-title" className={cn(textCn('rs-h1'), shared.title)}>
                    Questions before you get in touch
                </h2>
                <div ref={questionsRef} className={styles.questions}>
                    {FAQ_ITEMS.map((item, index) => (
                        <Collapse
                            key={item.question}
                            title={item.question}
                            icon="right-plus"
                            mode="clear"
                            borderBottom
                            openedClassName={OPENED_CLASS_NAME}
                        >
                            <FaqAnswer item={item} showPublicSupportLink={index === 0} id={`lts-faq-answer-${index}`} />
                        </Collapse>
                    ))}
                </div>
                <noscript>
                    <style>{`.${styles.questions} { display: none; }`}</style>
                    {FAQ_ITEMS.map((item, index) => (
                        <section key={item.question}>
                            <h3 className={textCn('rs-h4')}>{item.question}</h3>
                            <FaqAnswer item={item} showPublicSupportLink={index === 0} />
                        </section>
                    ))}
                </noscript>
            </div>
        </section>
    );
};
