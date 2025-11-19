import { mediaTranslations, episodeTranslations } from './mediaTranslations';

type Language = 'en' | 'vi';

/**
 * Gets the translated title for a media item
 */
export const getMediaTitle = (mediaId: string, language: Language): string => {
    return (mediaTranslations[language] as any)[mediaId]?.title || '';
};

/**
 * Gets the translated description for a media item
 */
export const getMediaDescription = (mediaId: string, language: Language): string => {
    return (mediaTranslations[language] as any)[mediaId]?.description || '';
};

/**
 * Gets the translated episode title
 */
export const getEpisodeTitle = (episodeId: string, language: Language): string => {
    return (episodeTranslations[language] as any)[episodeId]?.title || '';
};

/**
 * Gets the translated episode description
 */
export const getEpisodeDescription = (episodeId: string, language: Language): string => {
    return (episodeTranslations[language] as any)[episodeId]?.description || '';
};

/**
 * Gets both title and description for media
 */
export const getMediaTranslation = (mediaId: string, language: Language) => {
    return {
        title: getMediaTitle(mediaId, language),
        description: getMediaDescription(mediaId, language)
    };
};

/**
 * Gets both title and description for episode
 */
export const getEpisodeTranslation = (episodeId: string, language: Language) => {
    return {
        title: getEpisodeTitle(episodeId, language),
        description: getEpisodeDescription(episodeId, language)
    };
};
