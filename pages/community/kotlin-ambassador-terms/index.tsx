import React from 'react';

import '@jetbrains/kotlin-web-site-ui/out/components/layout-v2';

import { COMMUNITY_URL } from '@jetbrains/kotlin-web-site-ui/out/components/header';
import { LandingLayout } from '@/components/landing-layout/landing-layout';
import { Terms } from '@/blocks/community/kotlin-ambassador-terms';

function Index() {
    return (
        <LandingLayout
            title="Kotlin Ambassador Program Terms"
            ogImageName="ambassadors.jpg"
            theme="light"
            hideTopMenu
            currentUrl={COMMUNITY_URL}
            noindex
            dataTestId="kotlin-ambassador-terms"
        >
            <Terms />
        </LandingLayout>
    );
}

export default Index;
