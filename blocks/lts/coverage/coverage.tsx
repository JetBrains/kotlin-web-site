import React, { FC } from 'react';
import cn from 'classnames';
import { cardCn } from '@rescui/card';
import { useTextStyles } from '@rescui/typography';
import Image from 'next/image';

import { SECTION_IDS } from '../constants';
import { COVERAGE_ITEMS } from './coverage-data';
import { useCardEntrance } from '../use-card-entrance';

import shared from '../lts.module.css';
import styles from './coverage.module.css';

import kotlinIcon from './images/kotlin.svg';
import kotlinxIcon from './images/kotlinx.svg';
import ktorIcon from './images/ktor.svg';
import exposedIcon from './images/exposed.svg';
import composeIcon from './images/compose-multiplatform.svg';

const COVERAGE_ICONS = {
    kotlin: kotlinIcon,
    kotlinx: kotlinxIcon,
    ktor: ktorIcon,
    exposed: exposedIcon,
    compose: composeIcon,
};

export const Coverage: FC = () => {
    const textCn = useTextStyles();
    const gridRef = useCardEntrance<HTMLUListElement>();

    return (
        <section
            id={SECTION_IDS.coverage}
            aria-labelledby="lts-coverage-title"
            className={cn(shared.section, shared.soft)}
            data-testid="lts-coverage"
        >
            <div className="ktl-layout ktl-layout--center">
                <h2
                    id="lts-coverage-title"
                    className={cn(textCn('rs-h1'), shared.title)}
                    data-testid="lts-coverage-title"
                >
                    What is covered by paid support
                </h2>
                <p className={cn(textCn('rs-text-1', { hardness: 'average' }), shared.lead)}>
                    Paid support covers the broader Kotlin stack and extends security support beyond the public
                    support window. We agree the components, platforms, release lines, and support window with your team.
                </p>

                <ul ref={gridRef} className={styles.grid}>
                    {COVERAGE_ITEMS.map(({ id, title, text }) => {
                        const icon = COVERAGE_ICONS[id];
                        return (
                            <li
                                key={id}
                                className={cn(cardCn({ paddings: 24, borderRadius: 8, disableBorder: true }), styles.card)}
                                data-testid="lts-coverage-item"
                            >
                                <Image src={icon} alt="" className={styles.icon} />
                                <div className={styles.cardCopy}>
                                    <h3 className={cn(textCn('rs-h3'), styles.cardTitle)}>{title}</h3>
                                    <p className={cn(textCn('rs-text-2', { hardness: 'average' }), styles.cardText)}>
                                        {text}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
};
