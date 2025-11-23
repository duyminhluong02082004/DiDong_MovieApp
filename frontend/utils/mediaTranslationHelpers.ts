import { mediaTranslations, episodeTranslations } from './mediaTranslations';

type Language = 'en' | 'vi';

/**
 * Maps media titles to their translation keys
 */
const titleToKeyMap: { [title: string]: string } = {
    // This Christmas
    'Home Alone 1': 'christmas-1',
    'Home Alone 2': 'christmas-2',
    'Home Alone 3': 'christmas-3',
    'Home Alone 4': 'christmas-4',
    'Home Alone 5': 'christmas-5',
    
    // Oscar Films
    'The Shawshank Redemption': 'media-1',
    'Top Gun: Maverick': 'media-2',
    'Gladiator': 'media-3',
    'Inception': 'media-4',
    'Braveheart': 'media-5',
    'The Hangover': 'media-6',
    
    // Bingeworthy TV Shows
    'The Last of Us': 'media-7',
    'Black Mirror': 'media-8',
    'Stranger Things': 'media-9',
    'Narcos': 'media-10',
    'Breaking Bad': 'media-11',
    
    // Today's Picks for You
    'The Godfather': 'media-12',
    'The Sopranos': 'media-13',
    'Hacksaw Ridge': 'media-14',
    'Dune': 'media-15',
    
    // Coming Soon
    'Avengers: Endgame': 'u-media-1',
    'Red Rain': 'u-media-2',
    'The Ghost Bride': 'u-media-3',
    
    // This Week
    'My Carsick Brother': 'u-media-4',
    "Sister's Love": 'u-media-5',
    'Zootopia 2': 'u-media-6',
    
    // Worth the Hype
    'SpongeBob: The Pirate Curse': 'u-media-7',
    'Tafiti: Desert Chaos': 'u-media-8',
    'Fairy Trap': 'u-media-9',
};

/**
 * Gets the translation key from media title
 */
const getKeyFromTitle = (title: string): string | undefined => {
    return titleToKeyMap[title];
};

/**
 * Gets the translated title for a media item using title lookup
 */
export const getMediaTitle = (title: string, language: Language): string => {
    const key = getKeyFromTitle(title);
    if (!key) return title; // Return original if no translation found
    return (mediaTranslations[language] as any)[key]?.title || title;
};

/**
 * Gets the translated description for a media item using title lookup
 */
export const getMediaDescription = (title: string, description: string, language: Language): string => {
    const key = getKeyFromTitle(title);
    if (!key) return description; // Return original if no translation found
    return (mediaTranslations[language] as any)[key]?.description || description;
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
 * Gets both title and description for media using title lookup
 */
export const getMediaTranslation = (title: string, description: string, language: Language) => {
    if (language === 'en') {
        return { title, description }; // Return original for English
    }
    
    return {
        title: getMediaTitle(title, language),
        description: getMediaDescription(title, description, language)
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
