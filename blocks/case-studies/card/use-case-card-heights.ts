import { useCallback, useEffect, useState } from 'react';
import { prepare, layout } from '@chenglou/pretext';
import { prepareRichInline, measureRichInlineStats } from '@chenglou/pretext/rich-inline';
import type { CaseItem } from '../case-studies';

// Card text typography (rs-text-2): JetBrains Sans 16px, line-height 24px, letter-spacing 0.0015em.
const FONT_REGULAR = '400 16px "JetBrains Sans"';
const FONT_BOLD = '700 16px "JetBrains Sans"'; // **bold** renders as <strong>
const LINE_HEIGHT = 24;
const LETTER_SPACING = 0.024;

// Card layout constants (see case-studies-card.module.css).
const CARD_BORDERS = 2;
const CONTENT_PADDING = 32;
const CONTENT_GAP = 24;
const PARAGRAPH_MARGIN = 16;
const LOGO_HEIGHT = 64;
const SIGNATURE_HEIGHT = 48;
const LINK_HEIGHT = 24;
const TECHNOLOGIES_HEIGHT = 24;
const YOUTUBE_ASPECT = 9 / 16; // player preview is maxresdefault.jpg, 1280×720

const FONT_SAMPLE = 'Kotlin case study success story — read the full story';

const BOLD_MARKER = '**';
const MARKDOWN_BOLD_PATTERN = /\*\*([^*]+)\*\*/g;
const PARAGRAPH_BOUNDARY_PATTERN = /\n\s*\n/;

// Prepared text handles, keyed by source — pretext layout is pure arithmetic over them.
const preparedRich = new Map<string, ReturnType<typeof prepareRichInline>>();
const preparedPlain = new Map<string, ReturnType<typeof prepare>>();

// Split a paragraph into **bold** runs — mirrors what markdown-to-jsx renders.
function paragraphRuns(paragraph: string) {
    return paragraph
        .split(MARKDOWN_BOLD_PATTERN)
        .map((text, index) => ({ text, font: index % 2 ? FONT_BOLD : FONT_REGULAR, letterSpacing: LETTER_SPACING }))
        .filter(run => run.text.length > 0);
}

function measureMixedFontsParagraph(paragraph: string, maxWidth: number): number {
    let prepared = preparedRich.get(paragraph);
    if (!prepared) {
        prepared = prepareRichInline(paragraphRuns(paragraph));
        preparedRich.set(paragraph, prepared);
    }
    return measureRichInlineStats(prepared, maxWidth).lineCount * LINE_HEIGHT;
}

function measureSingleFontParagraph(paragraph: string, maxWidth: number): number {
    let prepared = preparedPlain.get(paragraph);
    if (!prepared) {
        prepared = prepare(paragraph, FONT_REGULAR, { letterSpacing: LETTER_SPACING });
        preparedPlain.set(paragraph, prepared);
    }
    return layout(prepared, maxWidth, LINE_HEIGHT).height;
}

function measureParagraph(paragraph: string, maxWidth: number): number {
    if (paragraph.includes(BOLD_MARKER)) return measureMixedFontsParagraph(paragraph, maxWidth);
    return measureSingleFontParagraph(paragraph, maxWidth);
}

export type CaseCardImageAspect = { width: number; height: number } | null;

// Intrinsic image sizes probed so far, shared across mounts: path → size, null = failed probe.
const probeCache = new Map<string, CaseCardImageAspect>();

function descriptionHeight(item: CaseItem, textWidth: number): number {
    if (!item.description) return 0;
    const paragraphs = item.description.trim().split(PARAGRAPH_BOUNDARY_PATTERN).filter(p => p.length > 0);
    if (!paragraphs.length) return 0;
    return paragraphs.reduce((sum, p) => sum + measureParagraph(p, textWidth), 0) + PARAGRAPH_MARGIN * (paragraphs.length - 1);
}

function contentBlocksHeight(item: CaseItem, textWidth: number): number {
    const parts: number[] = [];

    const logos = item.alternateLogo || item.logo;
    if (logos?.length) parts.push(LOGO_HEIGHT);

    const text = descriptionHeight(item, textWidth);
    if (text) parts.push(text);
    if (item.signature) parts.push(SIGNATURE_HEIGHT);
    if (item.link) parts.push(LINK_HEIGHT);
    if (item.platforms?.length || item.frameworks?.length) parts.push(TECHNOLOGIES_HEIGHT);

    return parts.reduce((a, b) => a + b, 0) + CONTENT_GAP * Math.max(0, parts.length - 1);
}

function mediaHeight(
    item: CaseItem,
    columnWidth: number,
    imageAspects: ReadonlyMap<string, CaseCardImageAspect>,
): number | null {
    if (!item.media) return 0;
    const mediaWidth = columnWidth - CARD_BORDERS;
    if (item.media.type === 'youtube') return mediaWidth * YOUTUBE_ASPECT;

    const aspect = imageAspects.get(item.media.path);
    if (aspect === undefined) return null; // not probed yet
    if (!aspect) return 0; // failed probe, same as measuring before the image loads
    return mediaWidth * aspect.height / aspect.width;
}

// Card height at a column width, or null while a media image is not probed yet.
// Text is measured by pretext without touching the DOM; the rest of the card is data-driven constants.
export function computeCaseCardHeight(
    item: CaseItem,
    columnWidth: number,
    imageAspects: ReadonlyMap<string, CaseCardImageAspect>,
): number | null {
    const textWidth = columnWidth - CARD_BORDERS - CONTENT_PADDING * 2;
    if (textWidth <= 0) return null;

    const content = contentBlocksHeight(item, textWidth);
    const media = mediaHeight(item, columnWidth, imageAspects);
    if (media === null) return null;

    return CARD_BORDERS + CONTENT_PADDING * 2 + content + media;
}

function probeImageAspect(path: string): Promise<void> {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            probeCache.set(path, { width: img.naturalWidth, height: img.naturalHeight });
            resolve();
        };
        img.onerror = () => {
            probeCache.set(path, null);
            resolve();
        };
        img.src = path;
    });
}

export interface CaseCardHeights {
    getItemHeight: (item: CaseItem, ctx: { columnWidth: number }) => number | null;
}

function useFontsReady(): boolean {
    const [fontsReady, setFontsReady] = useState(false);

    // Pretext measures through canvas — web fonts must be loaded first.
    useEffect(() => {
        let cancelled = false;
        Promise.all([FONT_REGULAR, FONT_BOLD].map(font => document.fonts.load(font, FONT_SAMPLE)))
            .catch(() => undefined)
            .then(() => { if (!cancelled) setFontsReady(true); });
        return () => { cancelled = true; };
    }, []);

    return fontsReady;
}

function useImageAspects(items: CaseItem[]): ReadonlyMap<string, CaseCardImageAspect> {
    // Snapshot of the probe cache — a fresh instance re-triggers the grid distribution.
    const [imageAspects, setImageAspects] = useState<ReadonlyMap<string, CaseCardImageAspect>>(
        () => new Map(probeCache),
    );

    // Probe intrinsic sizes of local media images (YouTube is a fixed 16:9).
    useEffect(() => {
        const uncached: string[] = [];
        for (const item of items) {
            if (item.media?.type === 'image' && !probeCache.has(item.media.path)) uncached.push(item.media.path);
        }
        if (!uncached.length) return;

        let cancelled = false;
        Promise.all(uncached.map(probeImageAspect)).then(() => {
            if (!cancelled) setImageAspects(new Map(probeCache));
        });
        return () => { cancelled = true; };
    }, [items]);

    return imageAspects;
}

export function useCaseCardHeights(items: CaseItem[]): CaseCardHeights {
    const fontsReady = useFontsReady();
    const imageAspects = useImageAspects(items);

    const getItemHeight = useCallback(
        (item: CaseItem, ctx: { columnWidth: number }) => {
            if (!fontsReady) return null;
            return computeCaseCardHeight(item, ctx.columnWidth, imageAspects);
        },
        [fontsReady, imageAspects],
    );

    return { getItemHeight };
}
