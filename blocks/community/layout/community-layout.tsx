import React, { FC, useCallback, useMemo } from 'react';

import Head from 'next/head';

import GlobalHeader, { COMMUNITY_TITLE, COMMUNITY_URL } from '@jetbrains/kotlin-web-site-ui/out/components/header';
import GlobalFooter from '@jetbrains/kotlin-web-site-ui/out/components/footer';
import TopMenu from '@jetbrains/kotlin-web-site-ui/out/components/top-menu';
import { CtaBlock } from '@jetbrains/kotlin-web-site-ui/out/components/cta-block-v2';
import Button from '@rescui/button';
import { ThemeProvider } from '@rescui/ui-contexts';
import { useRouter } from 'next/router';
import { StickyHeader } from '../../../components/sticky-header/sticky-header';
import releasesDataRaw from '../../../data/releases.yml';
import searchConfig from '../../../search-config.json';
import { getCanonicalUrl, getSiteUrl } from '../../../utils/site-config';

const releasesData: ReleasesData = releasesDataRaw as ReleasesData;

const TOP_MENU_ITEMS = [
    {
        url: '/community/',
        title: 'Overview'
    },
    {
        url: '/community/user-groups/',
        title: 'Kotlin User Groups'
    },
    {
        url: '/community/ambassadors/',
        title: 'Ambassadors'
    }
];

interface CommunityLayoutProps {
    title: string;
    description?: string;
    ogImageName?: string;
    children: React.ReactNode;
    hideCta?: boolean;
    canonical?: string;
}

export const CommunityLayout: FC<CommunityLayoutProps> = ({
    title,
    ogImageName,
    description,
    children,
    hideCta = false,
    canonical
}) => {
    const theme = 'dark';
    const router = useRouter();
    const pathname = addTrailingSlash(router.pathname);
    const siteUrl = getSiteUrl();

    let items = TOP_MENU_ITEMS;

    let activeIndex = useMemo(
        () => TOP_MENU_ITEMS.map((item) => item.url).indexOf(pathname),
        [pathname]
    );

    const linkHandler = useCallback(
        (event, url) => {
            event.preventDefault();
            router.push(url);
        },
        [router]
    );

    const ogImagePath = useMemo(
        () => `${siteUrl}/assets/images/open-graph/${ogImageName ? ogImageName : 'general.png'}`,
        [ogImageName, siteUrl]
    );

    const ogImageTwitterPath = useMemo(
        () => (ogImageName ? ogImagePath : `${siteUrl}/assets/images/twitter/general.png`),
        [ogImageName, ogImagePath, siteUrl]
    );

    const canonicalUrl = canonical ?? getCanonicalUrl(router.pathname);

    if (activeIndex === -1) {
        activeIndex = items.length;
        items = [...items, {
            url: router.pathname + '/',
            title,
        }];
    }

    return (
        <>
            <Head>
                <title>{title}</title>

                {description && <meta name="description" content={description} />}

                <meta property="og:title" content={title} />
                <meta property="og:type" content="website" />
                <meta property="og:url" content={canonicalUrl} />

                <meta property="og:image" content={ogImagePath} />

                {description && <meta property="og:description" content={description} />}
                <meta property="og:site_name" content="Kotlin" />

                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:site" content="@kotlin" />
                <meta name="twitter:title" content={title} />
                {description && <meta name="twitter:description" content={description} />}
                <meta name="twitter:image:src" content={ogImageTwitterPath} />
                <link rel="canonical" href={canonicalUrl} />
            </Head>

            <GlobalHeader
                currentUrl={COMMUNITY_URL}
                currentTitle={COMMUNITY_TITLE}
                productWebUrl={releasesData.latest.url}
                hasSearch={true}
                searchConfig={searchConfig}
            />

            <StickyHeader>
                <div data-testid="top-menu">
                    <TopMenu
                        homeUrl={COMMUNITY_URL}
                        title={COMMUNITY_TITLE}
                        activeIndex={activeIndex}
                        items={items}
                        linkHandler={linkHandler}
                        mobileOverview={false}
                    />
                </div>
            </StickyHeader>

            {children}

            {!hideCta && (
                <CtaBlock
                    topTitle={'Help us improve'}
                    buttons={
                        <Button size="l" mode="rock" href="mailto:kug@jetbrains.com">
                            Write to us
                        </Button>
                    }
                    mainTitle={
                        <>
                            Give us your feedback or ask any questions
                            <br />
                            you have about the Kotlin community
                        </>
                    }
                />
            )}

            <ThemeProvider theme={theme}>
                <GlobalFooter />
            </ThemeProvider>
        </>
    );
};

function addTrailingSlash(path: string): string {
    return path.endsWith('/') ? path : `${path}/`;
}
