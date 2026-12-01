import React, { FC } from 'react';
import cn from 'classnames';
import { useTextStyles } from '@rescui/typography';
import { createFormServiceSubmitter, Form, Hidden, Input, PrivacyNotice, SubmitButton, useForm } from '@webteam/forms';
import '@jetbrains/kotlin-web-site-ui/out/components/typography';

import CheckIcon from '@rescui/icons/lib/check';
import MailIcon from './mail-icon.svg';
import styles from './subscription-form.module.css';

const FORM_ID = '4687';
const CONSENT_ID = 'mkt.newsletter.visitor';

const submitter = createFormServiceSubmitter('https://forms-service.jetbrains.com/feedback');

const SubmitControl: FC = () => {
    const { state } = useForm();

    if (state === 'submitted') {
        return (
            <span className={cn(styles.button, styles.submitted)}>
                <span className={styles.submittedText}>Subscribe</span>
                <CheckIcon className={styles.submittedIcon} />
            </span>
        );
    }

    return (
        <SubmitButton size="m" className={styles.button}>
            Subscribe
        </SubmitButton>
    );
};

export const SubscriptionForm: FC = () => {
    const textCn = useTextStyles();

    return (
        <Form
            formId={FORM_ID}
            submitter={submitter}
            className={styles.form}
        >
            <img src={MailIcon.src} className={styles.icon} alt="Subscribe form" />

            <div className={cn(styles.text, textCn('rs-h3'))}>
                Subscribe to be the first to know about new resources, webinars, and educational initiatives.
            </div>

            <Hidden name="kotlinforEducationNewsletter" type="boolean" value={true} />

            <Input
                id="education-newsletter-email"
                name="email"
                aria-label="Email address"
                placeholder="Email address"
                type="email"
                autoComplete="email"
                size="l"
                required
                className={styles.input}
            />

            <PrivacyNotice consentId={CONSENT_ID} size="m" preferShortText className={styles.checkbox} />

            <SubmitControl />
        </Form>
    );
};
