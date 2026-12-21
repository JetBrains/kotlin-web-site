import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const RASTER_LIMIT_BYTES = 500 * 1024;
const SVG_LIMIT_BYTES = 100 * 1024;
const ALLOWLIST_PATH = 'scripts/image-size-allowlist.txt';

const EXCLUDED_PATHS = [/^test\/snapshots\//];

const RULES = [
    { pattern: /\.(png|jpe?g|gif|webp|avif)$/i, limitBytes: RASTER_LIMIT_BYTES },
    { pattern: /\.svg$/i, limitBytes: SVG_LIMIT_BYTES }
];

function isExcluded(file) {
    return EXCLUDED_PATHS.some((pattern) => pattern.test(file));
}

function defaultLimitBytes(file) {
    if (isExcluded(file)) {
        return null;
    }
    const rule = RULES.find((r) => r.pattern.test(file));
    return rule ? rule.limitBytes : null;
}

function formatKB(bytes) {
    return `${Math.ceil(bytes / 1024)} KB`;
}

function gitFiles() {
    return execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
}

function gitChangedFiles(baseSha) {
    return execFileSync('git', ['diff', '--name-only', baseSha, 'HEAD'], { encoding: 'utf8' }).split('\n').filter(Boolean);
}

function targetFiles() {
    if (process.env.BASE_SHA) {
        return gitChangedFiles(process.env.BASE_SHA);
    }
    return gitFiles();
}

function parseAllowlist(content) {
    const entries = new Map();
    const errors = [];
    let comment = '';
    for (const rawLine of content.split('\n')) {
        const line = rawLine.trim();
        if (line === '') {
            comment = '';
            continue;
        }
        if (line.startsWith('#')) {
            comment = line.replace(/^#\s?/, '');
            continue;
        }
        const match = line.match(/^(.+?)\s+(\d+)\s*KB$/i);
        if (!match) {
            errors.push(`${ALLOWLIST_PATH}: invalid line "${line}", expected "<path> <size>KB"`);
            continue;
        }
        if (!comment) {
            errors.push(`${ALLOWLIST_PATH}: entry "${match[1]}" has no justification comment`);
            continue;
        }
        if (/^\[stub comment\]$/i.test(comment)) {
            errors.push(`${ALLOWLIST_PATH}: entry "${match[1]}" has placeholder comment "[STUB COMMENT]", write a real justification`);
            continue;
        }
        entries.set(match[1], { limitBytes: parseInt(match[2], 10) * 1024, comment });
        comment = '';
    }
    return { entries, errors };
}

function loadAllowlist() {
    if (!existsSync(ALLOWLIST_PATH)) {
        return { entries: new Map(), errors: [] };
    }
    return parseAllowlist(readFileSync(ALLOWLIST_PATH, 'utf8'));
}

function checkTargets(files, allowlist) {
    const violations = [];
    const stale = [];
    for (const file of files) {
        const defaultBytes = defaultLimitBytes(file);
        if (defaultBytes === null || !existsSync(file)) {
            continue;
        }
        const size = statSync(file).size;
        const entry = allowlist.get(file);
        const limitBytes = entry ? entry.limitBytes : defaultBytes;
        if (size > limitBytes) {
            const source = entry ? ' (allowlist limit)' : '';
            violations.push(`${file}: ${formatKB(size)} exceeds ${formatKB(limitBytes)}${source}`);
        }
        if (entry && size <= defaultBytes) {
            stale.push(`${file}: ${formatKB(size)} fits the default limit ${formatKB(defaultBytes)}, remove the allowlist entry`);
        }
    }
    return { violations, stale };
}

function missingAllowlistTargets(allowlist) {
    const missing = [];
    for (const file of allowlist.keys()) {
        if (!existsSync(file)) {
            missing.push(`${file}: file does not exist, remove the allowlist entry`);
        }
    }
    return missing;
}

function report(problems) {
    if (problems.length === 0) {
        return 0;
    }
    console.error('Image size check failed:');
    problems.forEach((problem) => console.error(`  ${problem}`));
    console.error('');
    console.error('Compress the image (sharp, cwebp, WebP conversion) or add an entry');
    console.error(`with a justification comment to ${ALLOWLIST_PATH} in the same pull request.`);
    return 1;
}

function updateAllowlist() {
    const { entries, errors } = loadAllowlist();
    if (errors.length > 0) {
        errors.forEach((error) => console.error(error));
        process.exit(1);
    }
    const additions = [];
    for (const file of targetFiles()) {
        const defaultBytes = defaultLimitBytes(file);
        if (defaultBytes === null || entries.has(file) || !existsSync(file)) {
            continue;
        }
        const size = statSync(file).size;
        if (size > defaultBytes) {
            additions.push({ file, kb: Math.ceil(size / 1024) });
        }
    }
    additions.sort((a, b) => b.kb - a.kb);
    const blocks = [];
    for (const [file, entry] of entries) {
        blocks.push(`# ${entry.comment}\n${file} ${Math.ceil(entry.limitBytes / 1024)}KB\n`);
    }
    for (const addition of additions) {
        blocks.push(`# [STUB COMMENT]\n${addition.file} ${addition.kb}KB\n`);
    }
    writeFileSync(ALLOWLIST_PATH, blocks.join('\n'));
    console.log(`${ALLOWLIST_PATH}: kept ${entries.size} entries, added ${additions.length} new entries`);
    console.log('Fill the [STUB COMMENT] justifications before merging.');
}

if (process.argv.includes('--update')) {
    updateAllowlist();
} else {
    const { entries, errors } = loadAllowlist();
    const files = targetFiles();
    const { violations, stale } = checkTargets(files, entries);
    const problems = [...errors, ...violations, ...stale, ...missingAllowlistTargets(entries)];
    if (problems.length > 0) {
        process.exit(report(problems));
    }
    const imageCount = files.filter((f) => defaultLimitBytes(f) !== null).length;
    console.log(`Image size check passed (${imageCount} images checked)`);
}
