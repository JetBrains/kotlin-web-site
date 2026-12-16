import cn from 'classnames';

import { Urls } from '@webteam/data-services';
import { Checkbox, Form, Input, SubmitButton, createFormServiceSubmitter } from '@webteam/forms';
import type { Submitter } from '@webteam/forms';
import { useTextStyles } from '@rescui/typography';

import { useHydrated } from '@/hooks';
import styles from './invitation.module.css';

const FORM_ID = 'contactme/kotlin_ambassadors';

// Hosts whose form submissions go to the production form service; all other
// hosts (localhost, preview deployments) submit to the preprod one.
// www.kotlinlang.org redirects to the apex, so it never appears here.
const PROD_HOSTNAMES = ['kotlinlang.org', 'staging.kotlinlang.org'];

function getFeedbackUrl(): string {
    return typeof window !== 'undefined' && PROD_HOSTNAMES.includes(window.location.hostname)
        ? Urls.FORM_SERVICE
        : Urls.FORM_SERVICE_DEV;
}

const formServiceSubmitter = createFormServiceSubmitter(getFeedbackUrl());

const TERMS_URL = '/community/kotlin-ambassador-terms/';
const PRIVACY_URL = 'https://www.jetbrains.com/legal/docs/privacy/privacy/';

function isSubmitterError(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !(value instanceof Error);
}

const submitter: Submitter = async function submitter(formData) {
    if (!formData.termsAccepted) {
        return Promise.reject({ termsAccepted: 'This field is required' });
    }

    const { termsAccepted, ...payload } = formData;

    try {
        await formServiceSubmitter({ ...payload, privacyConsentType: ['mkt.general.complexGoals'] });
    } catch (error) {
        return Promise.reject(
            isSubmitterError(error)
                ? error
                : { form: 'An error occurred while sending your message, please try again later.' }
        );
    }

    return { success: true, cause: [] };
};


// Must exceed the collapse duration in invitation.module.css (1s), or the card
// is unmounted mid-animation.
export const INVITATION_EXIT_TIMEOUT = 2000;

interface InvitationProps {
    accepted: boolean;
    onAccepted: () => void;
}

export function Invitation({ accepted, onAccepted }: InvitationProps) {
    const textCn = useTextStyles();
    const ready = useHydrated();

    return (
        <section data-testid="kotlin-ambassador-invitation">
            <div className={cn(styles.collapse, accepted && styles.leaving)} aria-hidden={accepted}>
                <div
                    className={cn('ktl-layout-v2', 'ktl-layout--center', styles.gradientCard)}
                    data-testid="kotlin-ambassador-gradient-card"
                >
                    <div className={styles.intro} data-testid="kotlin-ambassador-intro">
                        <p className={cn(textCn('rs-subtitle-2'), styles.introText)}>
                            Your work makes a difference to the Kotlin community. You share your knowledge, inspire other
                            developers, and help the ecosystem grow &ndash; and we&rsquo;d love to recognize that.
                        </p>
                        <p className={cn(textCn('rs-subtitle-2'), styles.introText)}>
                            We&rsquo;d love to invite you to join the Kotlin Ambassadors Program: a community of experts,
                            creators, educators, and community leaders who share your passion for&nbsp;Kotlin.
                        </p>
                    </div>
                    <div className={styles.formCard} data-testid="kotlin-ambassador-form-card">
                        <Form formId={FORM_ID} submitter={submitter} afterSubmit={onAccepted} className={styles.form}>
                            <noscript>Enable JavaScript to use this form.</noscript>
                            <fieldset disabled={!ready} className={styles.noJsGuard}>
                                <div className={styles.fields}>
                                    <Input
                                        name="first_name"
                                        label="First name"
                                        placeholder="Your first name"
                                        required
                                        className={styles.field}
                                    />
                                    <Input
                                        name="last_name"
                                        label="Last name"
                                        placeholder="Your last name"
                                        required
                                        className={styles.field}
                                    />
                                    <Input
                                        name="email"
                                        label="Email"
                                        type="email"
                                        placeholder="Your email"
                                        required
                                        className={styles.field}
                                    />
                                    <Checkbox name="termsAccepted" writeFalse size="s" className={styles.checkbox}>
                                        I agree to the{' '}
                                        <a className={textCn('rs-link')} href={TERMS_URL} target="_blank" rel="noreferrer noopener">
                                            Terms &amp; Conditions
                                        </a>{' '}
                                        and{' '}
                                        <a className={textCn('rs-link')} href={PRIVACY_URL} target="_blank" rel="noreferrer noopener">
                                            Privacy Policy
                                        </a>
                                        .
                                    </Checkbox>
                                    <Checkbox name="newsletter_opt_in" writeFalse size="s" className={styles.checkbox}>
                                        Send me helpful educational materials and program news.
                                    </Checkbox>
                                </div>
                                <SubmitButton mode="classic" size="l">
                                    Accept invitation
                                </SubmitButton>
                            </fieldset>
                        </Form>
                    </div>
                </div>
            </div>
        </section>
    );
}
