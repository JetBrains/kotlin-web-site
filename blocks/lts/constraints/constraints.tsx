import React, { FC } from 'react';
import cn from 'classnames';
import { createTextCn, useTextStyles } from '@rescui/typography';
import { Tooltip } from '@rescui/tooltip';
import { InfoOutlineIcon } from '@rescui/icons';

import { CONTACT_TEAM_URL, PUBLIC_SUPPORT_URL } from '../constants';
import shared from '../lts.module.css';
import styles from './constraints.module.css';
import { useTimelineEntrance } from './use-timeline-entrance';

const tooltipTextCn = createTextCn('dark');

export const Constraints: FC = () => {
    const textCn = useTextStyles();
    const timelineRef = useTimelineEntrance<HTMLTableElement>({
        pending: styles.isPending,
        playing: styles.isPlaying,
    });

    return (
        <section
            className={cn(shared.section, shared.light, styles.section)}
            aria-labelledby="lts-constraints-title"
            data-testid="lts-constraints"
        >
            <div className={cn('ktl-layout', 'ktl-layout--center', styles.layout)}>
                <div>
                    <h2 id="lts-constraints-title" className={cn(textCn('rs-h1'), shared.title)}>
                        When Kotlin&nbsp;LTS can help
                    </h2>
                    <p className={cn(textCn('rs-text-1', { hardness: 'average' }), shared.lead)}>
                        When you need security fixes but want to stay on your current Kotlin stack because upgrading would
                        require additional development, testing, or migration effort.
                    </p>
                    <p className={cn(textCn('rs-text-1'), styles.contact)}>
                        <a className={textCn('rs-link')} href={CONTACT_TEAM_URL}>Get a free assessment of your stack</a>
                    </p>
                </div>
                <table
                    ref={timelineRef}
                    role="table"
                    aria-label="Kotlin security support by version"
                    className={cn(textCn('rs-text-2'), styles.comparison)}
                    data-testid="lts-constraints-timeline"
                >
                    <thead role="rowgroup" className={styles.rowGroup}>
                        <tr role="row" className={styles.row}>
                            <td role="cell" className={styles.corner} />
                            <th role="columnheader" scope="col" className={styles.columnHeader}>
                                Kotlin 2.3 and earlier
                            </th>
                            <th role="columnheader" scope="col" className={styles.columnHeader}>
                                Kotlin 2.4
                            </th>
                        </tr>
                    </thead>
                    <tbody role="rowgroup" className={styles.rowGroup}>
                        <tr role="row" className={styles.row}>
                            <th role="rowheader" scope="row" className={styles.rowHeader}>
                                Free public support
                                <span className={cn(textCn('rs-text-3', { hardness: 'average' }), styles.supportStatus)}>
                                    Current: Kotlin 2.4 through{' '}
                                    <span className={styles.dateWithInfo}>
                                        <time dateTime="2027-12">December 2027</time>{' '}
                                        <Tooltip
                                            placement="bottom-start"
                                            fallbackPlacements={['bottom-end', 'top-start', 'top-end']}
                                            renderBesideTrigger
                                            content={
                                                <span className={styles.tooltipContent}>
                                                    18 months of support per language release
                                                    <a href={PUBLIC_SUPPORT_URL} className={tooltipTextCn('rs-link')}>
                                                        Learn more
                                                    </a>
                                                </span>
                                            }
                                        >
                                            {({ targetProps }) => (
                                                <button
                                                    {...targetProps}
                                                    ref={targetProps.ref as React.Ref<HTMLButtonElement>}
                                                    type="button"
                                                    className={styles.infoButton}
                                                    aria-label="Free public support terms"
                                                >
                                                    <InfoOutlineIcon size="s" aria-hidden="true" />
                                                </button>
                                            )}
                                        </Tooltip>
                                    </span>
                                </span>
                            </th>
                            <td role="cell" className={styles.empty}>
                                <span className={styles.srOnly}>Not covered</span>
                            </td>
                            <td role="cell" className={cn(styles.support, styles.publicSupport)}>
                                <span className={styles.supportTitle}>Kotlin standard library for the JVM</span>
                            </td>
                        </tr>
                        <tr role="row" className={styles.row}>
                            <th role="rowheader" scope="row" className={styles.rowHeader}>
                                Paid Kotlin LTS
                            </th>
                            <td role="cell" colSpan={2} className={cn(styles.support, styles.paidSupport)}>
                                <span className={styles.supportTitle}>
                                    Backported security fixes for the Kotlin components and versions you choose
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    );
};
