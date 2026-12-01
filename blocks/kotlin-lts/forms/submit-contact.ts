import { formService } from '@webteam/data-services';
import type { Submitter } from '@webteam/forms';

export const FORM_ID = 'consent/10118';
export const CONSENT_ID = 'mkt.general.user-intention';
const EMAIL_VALIDATION_URL = 'https://account.jetbrains.com/services/rest/validation/v1/checkEmail';
const SUBMISSION_FAILED = 'We couldn’t send your request. Please try again.';
const googleCaptchaScripts = new Map<string, Promise<Window['grecaptcha']>>();
const tencentCaptchaScripts = new Map<string, Promise<Window['TencentCaptcha']>>();

type Assessment = {
    assessmentType: string;
    requestId: string;
    captchaDetails?: { siteKey?: string };
};

type FormsServiceResponse = {
    success?: boolean;
    assessment?: Assessment;
};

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

function postJson(url: string | URL, body: object) {
    return fetch(url, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        referrerPolicy: 'strict-origin-when-cross-origin',
        signal: AbortSignal.timeout?.(25_000),
    });
}

function loadCaptchaScript<T>(src: string, scripts: Map<string, Promise<T>>, getProvider: () => T): Promise<T> {
    const existing = scripts.get(src);
    if (existing) return existing;

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    const loading = new Promise<T>((resolve, reject) => {
        script.onload = () => {
            const provider = getProvider();
            if (provider) resolve(provider);
            else reject(new Error('CAPTCHA script did not initialize'));
        };
        script.onerror = () => reject(new Error('CAPTCHA script could not be loaded'));
        document.body.appendChild(script);
    }).catch((error) => {
        scripts.delete(src);
        script.remove();
        throw error;
    });
    scripts.set(src, loading);
    return loading;
}

async function getGoogleResponse(siteKey: string) {
    const src = new URL('https://www.google.com/recaptcha/api.js');
    src.search = new URLSearchParams({ render: siteKey, hl: 'en-gb' }).toString();
    const captcha = await loadCaptchaScript(src.href, googleCaptchaScripts, () => window.grecaptcha);
    await new Promise<void>((resolve) => captcha.ready(resolve));
    const token = await captcha.execute(siteKey, { action: 'submit' });
    if (!token) throw new Error('Google CAPTCHA did not return a token');
    return { token };
}

async function getTencentResponse(siteKey: string, useNext: boolean) {
    const src = useNext ? 'https://turing.captcha.qcloud.com/TJCaptcha.js' : 'https://ssl.captcha.qq.com/TCaptcha.js';
    const TencentCaptcha = await loadCaptchaScript(src, tencentCaptchaScripts, () => window.TencentCaptcha);
    return new Promise<{ ticket: string; randstr: string; appid?: string }>((resolve, reject) => {
        const captcha = new TencentCaptcha(
            siteKey,
            ({ ticket, randstr, appid }) => {
                if (!ticket || !randstr || (!useNext && !appid)) {
                    reject(new Error('Tencent CAPTCHA did not return a token'));
                    return;
                }
                resolve(useNext ? { ticket, randstr } : { ticket, randstr, appid });
            },
            { userLanguage: 'zh-cn' },
        );
        captcha.show();
    });
}

async function assessSubmission({ assessmentType, requestId, captchaDetails }: Assessment) {
    const siteKey = captchaDetails?.siteKey;
    if (!requestId || !siteKey) throw new Error('Forms Service returned an incomplete CAPTCHA challenge');

    let captchaResult: object;
    switch (assessmentType) {
        case 'reCaptcha v3':
            captchaResult = await getGoogleResponse(siteKey);
            break;
        case 'tencent':
        case 'tencent_next':
            captchaResult = await getTencentResponse(siteKey, assessmentType === 'tencent_next');
            break;
        default:
            throw new Error('Forms Service returned an unsupported CAPTCHA challenge');
    }

    const response = await postJson(new URL('/assessment', formService.urls.submitUrl), {
        requestId,
        assessmentResponse: { ...captchaResult, type: assessmentType },
    });
    if (!response.ok || (await response.json())?.success !== true) {
        throw new Error('Forms Service did not accept the CAPTCHA response');
    }
}

export const submitContact: Submitter = async (formData) => {
    const emailError = await validateWorkEmail(String(formData.email ?? ''));
    if (emailError) throw { email: emailError };

    try {
        // Form 10118 is registered with the Forms Service schema and consent handler.
        const response = await postJson(formService.urls.submitUrl, formData);
        if (!response.ok && response.status !== 429) {
            throw new Error('Forms Service request failed');
        }

        const result: FormsServiceResponse = await response.json();
        if (response.ok && result?.success === true) return { success: true };
        if (result?.assessment) {
            await assessSubmission(result.assessment);
            return { success: true };
        }
    } catch {
        throw { form: SUBMISSION_FAILED };
    }

    throw { form: SUBMISSION_FAILED };
};
