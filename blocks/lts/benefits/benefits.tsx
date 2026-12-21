import React, { FC } from 'react';
import cn from 'classnames';
import { useTextStyles } from '@rescui/typography';
import { CheckIcon } from '@rescui/icons';

import { PUBLIC_SUPPORT_URL, SECTION_IDS } from '../constants';
import { SUPPORT_OPTIONS } from './benefits-data';
import shared from '../lts.module.css';
import styles from './benefits.module.css';

export const Benefits: FC = () => {
    const textCn = useTextStyles();

    return (
        <section
            id={SECTION_IDS.benefits}
            aria-labelledby="lts-benefits-title"
            className={cn(shared.section, shared.soft)}
            data-testid="lts-benefits"
        >
            <div className="ktl-layout ktl-layout--center">
                <h2 id="lts-benefits-title" className={cn(textCn('rs-h1'), shared.title)}>
                    Compare support options
                </h2>
                <div className={styles.options}>
                    {SUPPORT_OPTIONS.map(({ id, title, rows }) => (
                        <article
                            key={id}
                            aria-labelledby={`lts-benefits-${id}-title`}
                            className={cn(styles.option, styles[id])}
                            data-testid="lts-benefits-option"
                        >
                            <h3 id={`lts-benefits-${id}-title`} className={cn(textCn('rs-h3'), styles.header)}>
                                {title}
                            </h3>
                            {rows.map((row) => (
                                <div key={row.id} className={cn(textCn('rs-text-2'), styles.row)}>
                                    {row.checklist && (
                                        <ul className={styles.checklist}>
                                            {row.checklist.map(({ label, subItems }, index) => (
                                                <li key={index}>
                                                    <CheckIcon size="s" className={styles.checkIcon} aria-hidden="true" />
                                                    <div>
                                                        {label}
                                                        {subItems && (
                                                            <ul className={styles.subList}>
                                                                {subItems.map((subItem) => (
                                                                    <li key={subItem}>{subItem}</li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {row.content}
                                    {row.withPolicyLink && (
                                        <a
                                            href={PUBLIC_SUPPORT_URL}
                                            className={cn(textCn('rs-link'), styles.policyLink)}
                                        >
                                            Public support policy <span aria-hidden="true">↗</span>
                                        </a>
                                    )}
                                </div>
                            ))}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};
