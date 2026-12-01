import { createFormServiceSubmitter, type AsyncValidator } from '@webteam/forms';

export const FORM_ID = 'consent/10118';
export const CONSENT_ID = 'mkt.general.user-intention';
const EMAIL_VALIDATION_URL = 'https://account.jetbrains.com/services/rest/validation/v1/checkEmail';

// Known limitation in @webteam/forms 0.23.3: a failed CAPTCHA script load cannot
// be retried (the failed script tag is treated as already loaded). Revisit after
// the WUI-2110 release.
export const submitter = createFormServiceSubmitter('https://forms-service.jetbrains.com/feedback');

async function validateWorkEmail(email: string): Promise<string | null> {
    const url = new URL(EMAIL_VALIDATION_URL);
    url.searchParams.set('email', email);

    try {
        const response = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout?.(10_000),
        });
        if (!response.ok) throw new Error('Work email validation failed');

        const result = await response.json();
        if (result.isFree || result.isDisposable || result.isEducational) {
            return 'Enter your work email address.';
        }
        if (result.isValid !== true || result.isUnderPurchaseSanctions) {
            return 'Enter a valid work email address.';
        }
        return null;
    } catch {
        return 'We couldn’t verify your work email address. Please try again.';
    }
}

export const workEmailValidator: AsyncValidator = async (value) => {
    if (typeof value !== 'string' || value === '') return [true, null];
    const error = await validateWorkEmail(value);
    return [error === null, error];
};
