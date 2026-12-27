import React, { ReactNode } from 'react';

type ChecklistItem = {
    label: ReactNode;
    subItems?: string[];
};

type SupportOptionRow = {
    id: string;
    content?: ReactNode;
    checklist?: ChecklistItem[];
    withPolicyLink?: boolean;
};

type SupportOption = {
    id: 'public' | 'paid';
    title: string;
    rows: SupportOptionRow[];
};

export const SUPPORT_OPTIONS: SupportOption[] = [
    {
        id: 'public',
        title: 'Public support (free)',
        rows: [
            {
                id: 'scope',
                checklist: [{ label: 'Kotlin standard library for the JVM' }],
            },
            {
                id: 'versions',
                content: (
                    <p>
                        Available for <strong>Kotlin 2.4 and later</strong>, with <strong>18 months of support</strong>{' '}
                        per language release.
                    </p>
                ),
                withPolicyLink: true,
            },
            {
                id: 'delivery',
                content: (
                    <p>
                        Delivered through <strong>public Kotlin releases</strong>.
                    </p>
                ),
            },
            {
                id: 'best-for',
                checklist: [
                    { label: <strong>Public standard-library update</strong> },
                    { label: 'Fits into your normal release cycle' },
                ],
            },
        ],
    },
    {
        id: 'paid',
        title: 'Paid Kotlin LTS',
        rows: [
            {
                id: 'scope',
                checklist: [
                    { label: 'Kotlin for all targets (the compiler with plugins, and standard library)' },
                    { label: 'kotlinx libraries (including coroutines and serialization)' },
                    { label: 'Ktor' },
                    { label: 'Exposed' },
                    { label: 'Compose Multiplatform' },
                ],
            },
            {
                id: 'versions',
                content: (
                    <p>
                        You can <strong>request backports</strong> for older or newer versions, including releases
                        before Kotlin 2.4. You and the Kotlin team <strong>set the support period</strong> together.
                    </p>
                ),
            },
            {
                id: 'delivery',
                content: (
                    <p>
                        Delivered as <strong>patched builds</strong> from a subscriber-only repository.
                    </p>
                ),
            },
            {
                id: 'best-for',
                checklist: [
                    { label: <strong>Security fix for your current stack</strong> },
                    {
                        label: 'No broader upgrade needed',
                        subItems: ['No dependency changes', 'No recertification', 'No significant migration effort'],
                    },
                ],
            },
        ],
    },
];
