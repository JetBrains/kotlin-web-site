import React from 'react';

import { LandingLayout } from '@/components/landing-layout/landing-layout';
import { KOTLIN_LTS_TITLE, KOTLIN_LTS_URL } from '@jetbrains/kotlin-web-site-ui/out/components/header';
import { LTS_TOP_MENU } from '@/blocks/lts/navigation';
import { Hero } from '@/blocks/lts/hero/hero';
import { Benefits } from '@/blocks/lts/benefits/benefits';
import { Coverage } from '@/blocks/lts/coverage/coverage';
import { PatchInPlace } from '@/blocks/lts/patch-in-place/patch-in-place';
import { Cta } from '@/blocks/lts/cta/cta';
import { Newsletter } from '@/blocks/lts/newsletter/newsletter';
import { Constraints } from '@/blocks/lts/constraints/constraints';
import { Faq } from '@/blocks/lts/faq/faq';

export default function LtsLanding() {
    return (
        <LandingLayout
            dataTestId="lts-landing"
            title="Kotlin Long-Term Security Support"
            description="Long-term security support for your Kotlin stack, with minimal upgrade effort. Discuss coverage and paid support with the Kotlin team."
            theme="light"
            footerTheme="light"
            currentTitle={KOTLIN_LTS_TITLE}
            currentUrl={KOTLIN_LTS_URL}
            ogImageName="kotlin-lts.png"
            {...LTS_TOP_MENU}
        >
            <main className="ktl-layout-to-2">
                <Hero />
                <Constraints />
                <Coverage />
                <PatchInPlace />
                <Benefits />
                <Newsletter />
                <Faq />
                <Cta />
            </main>
        </LandingLayout>
    );
}
