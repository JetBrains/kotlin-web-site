import React from 'react';
import { Button } from '@rescui/button';

import { LandingLayoutProps } from '@/components/landing-layout/landing-layout';
import { CONTACT_TEAM_URL, LTS_URL, NEWSLETTER_URL } from './constants';

export const LTS_TOP_MENU: Pick<
    LandingLayoutProps,
    'topMenuTitle' | 'topMenuHomeUrl' | 'topMenuItems' | 'topMenuButton'
> = {
    topMenuTitle: 'Kotlin Long-Term Security Support',
    topMenuHomeUrl: LTS_URL,
    topMenuItems: [{title: 'Overview', url: LTS_URL}, { title: 'Security Newsletter', url: NEWSLETTER_URL }],
    topMenuButton: <Button href={CONTACT_TEAM_URL}>Contact team</Button>,
};
