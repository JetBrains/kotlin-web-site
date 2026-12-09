import React from 'react';
import { Button } from '@rescui/button';
import { KOTLIN_LTS_TITLE, KOTLIN_LTS_URL } from '@jetbrains/kotlin-web-site-ui/out/components/header';

import { LandingLayoutProps } from '@/components/landing-layout/landing-layout';
import { CONTACT_TEAM_URL, NEWSLETTER_URL } from './constants';

export const LTS_TOP_MENU: Pick<
    LandingLayoutProps,
    'topMenuTitle' | 'topMenuHomeUrl' | 'topMenuItems' | 'topMenuButton'
> = {
    topMenuTitle: KOTLIN_LTS_TITLE,
    topMenuHomeUrl: KOTLIN_LTS_URL,
    topMenuItems: [{ title: 'Security Newsletter', url: NEWSLETTER_URL }],
    topMenuButton: <Button href={CONTACT_TEAM_URL}>Contact team</Button>,
};
