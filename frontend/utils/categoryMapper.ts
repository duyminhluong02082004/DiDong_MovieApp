import { translations } from './translations';

type Language = 'en' | 'vi';

export const getGenreTranslation = (genre: string, language: Language): string => {
    const t = translations[language];

    const genreMap: { [key: string]: string } = {
        Action: t.action,
        Drama: t.drama,
        Thriller: t.thriller,
        'Sci-Fi': t.sciFi,
        Horror: t.horror,
        Comedy: t.comedy,
    };

    return genreMap[genre] || genre;
};

/**
 * Get all genres with translations
 */
export const getAllGenres = (language: Language) => {
    const t = translations[language];

    return [
        { key: 'Action', label: t.action },
        { key: 'Drama', label: t.drama },
        { key: 'Thriller', label: t.thriller },
        { key: 'Sci-Fi', label: t.sciFi },
        { key: 'Horror', label: t.horror },
        { key: 'Comedy', label: t.comedy },
    ];
};
