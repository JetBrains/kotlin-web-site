export type CaseType = 'multiplatform' | 'backend' | 'ai';
export type CaseTypes = CaseType | CaseType[];

export const hasCaseType = (caseTypes: CaseTypes, caseType: CaseType): boolean => Array.isArray(caseTypes)
    ? caseTypes.includes(caseType)
    : caseTypes === caseType;

export type  CaseTypeSwitch = 'all' | CaseType;

export const Platforms = [
    'android',
    'ios',
    'desktop',
    'frontend',
    'backend',
] as const;

export const PlatformNames: Record<typeof Platforms[number], string> = {
    "android": "Android",
    "ios": "iOS",
    "desktop": "Desktop",
    "frontend": "Frontend",
    "backend": "Backend",
}

export type CasePlatform = typeof Platforms[number] | 'compose-multiplatform';

export const Frameworks = [
    'spring',
    'exposed',
    'ktor',
] as const;

export type CaseFramework = typeof Frameworks[number];

type Signature = {
    name: string;
    position: string;
}

type YoutubeMedia = {
    type: 'youtube';
    videoId: string;
};

type ImageMedia = {
    type: 'image';
    path: string;
};

type Media = YoutubeMedia | ImageMedia;

export interface CaseItem {
    id: string;
    type: CaseTypes;
    description: string;
    isExternal?: boolean;
    link?: string;
    linkText?: string;
    linkStyle?: 'button' | 'text';
    logo?: string[];
    alternateLogo?: string[];
    signature?: Signature;
    platforms?: CasePlatform[];
    frameworks?: CaseFramework[];
    media?: Media;
    featuredOnMainPage?: boolean;
}
