import cn from 'classnames';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useTextStyles } from '@rescui/typography';

import { AMBASSADOR_IMAGE_SIGN } from '@/blocks/community/ambassadors/ambassador-images';
import { Invitation, INVITATION_EXIT_TIMEOUT } from '@/blocks/community/kotlin-ambassador/invitation/invitation';

import styles from './hero.module.css';

export function Hero() {
    const textCn = useTextStyles();
    const [accepted, setAccepted] = useState(false);
    const [invitationGone, setInvitationGone] = useState(false);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const titleGroupRef = useRef<HTMLDivElement>(null);

    const handleAccepted = useCallback(() => setAccepted(true), []);

    useEffect(() => {
        if (!accepted) return;

        const timer = setTimeout(() => setInvitationGone(true), INVITATION_EXIT_TIMEOUT);
        titleRef.current?.focus({ preventScroll: true });

        titleGroupRef.current?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'center'
        });

        return () => clearTimeout(timer);
    }, [accepted]);

    return (
        <section className={styles.hero} data-testid="kotlin-ambassador-hero">
            <div
                className={cn('ktl-layout-v2', 'ktl-layout--center', styles.content)}
                data-testid="kotlin-ambassador-hero-content"
            >
                <div
                    className={cn(styles.heading, accepted && styles.headingAccepted)}
                    data-testid="kotlin-ambassador-heading"
                >
                    <div className={styles.signGroup}>
                        <img
                            className={styles.sign}
                            src={AMBASSADOR_IMAGE_SIGN.src}
                            alt="Kotlin Ambassadors sign"
                            data-testid="kotlin-ambassador-sign"
                        />
                        <h2 className={cn(textCn('rs-h2'), styles.programTitle)} data-testid="kotlin-ambassador-program-title">
                            Kotlin Ambassadors Program
                        </h2>
                    </div>
                    <div
                        ref={titleGroupRef}
                        className={cn(styles.titleGroup, accepted && styles.entered)}
                    >
                        {accepted ? (
                            <>
                                <h1
                                    ref={titleRef}
                                    tabIndex={-1}
                                    className={cn(textCn('rs-hero'), styles.title)}
                                    data-testid="kotlin-ambassador-title"
                                >
                                    Welcome to the Kotlin Ambassadors!
                                </h1>
                                <p className={cn(textCn('rs-subtitle-2'), styles.subtitle)} data-testid="kotlin-ambassador-subtitle">
                                    Thank you for everything you bring to the Kotlin community. Explore your benefits, get
                                    your badge, and let the community know.
                                </p>
                            </>
                        ) : (
                            <>
                                <h1 className={cn(textCn('rs-hero'), styles.title)} data-testid="kotlin-ambassador-title">
                                    Congratulations!
                                </h1>
                                <p className={cn(textCn('rs-subtitle-2'), styles.subtitle)} data-testid="kotlin-ambassador-subtitle">
                                    You&rsquo;re invited to become<br className={styles.break} />a Kotlin Ambassador.
                                </p>
                            </>
                        )}
                    </div>
                </div>
                {!invitationGone && <Invitation accepted={accepted} onAccepted={handleAccepted} />}
            </div>
        </section>
    );
}
