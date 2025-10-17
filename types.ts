// types.ts

export interface SideCharacter {
    name: string;
    role: string;
}

export interface Term {
    term: string;
    explanation: string;
}

export interface Annotations {
    sideCharacters: SideCharacter[];
    terms: Term[];
}

export interface TitlesAndHashtags {
    titles: string[];
    hashtags: string[];
}

export interface StoryGenerationParams {
    idea: string;
    genre: string[];
    style: string;
    wordCount: number;
    characterProfile: string;
    characterDescription: string;
}

export interface StoryGenerationResult {
    story: string;
    annotations: Annotations;
}