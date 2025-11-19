import { translations } from './translations';

type Language = 'en' | 'vi';

/**
 * Maps category names to their translated versions
 */
export const getCategoryTranslation = (category: string, language: Language): string => {
    const t = translations[language];
    
    const categoryMap: { [key: string]: string } = {
        'Action': t.action,
        'Drama': t.drama,
        'Thriller': t.thriller,
        'Sci-Fi': t.sciFi,
        'Horror': t.horror,
        'Comedy': t.comedy,
    };
    
    return categoryMap[category] || category;
};

/**
 * Get all categories with translations
 */
export const getAllCategories = (language: Language) => {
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
