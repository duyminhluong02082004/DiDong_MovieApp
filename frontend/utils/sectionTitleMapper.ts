import { translations } from './translations';

type Language = 'en' | 'vi';

/**
 * Maps section titles from JSON data files to their translated versions
 */
export const getSectionTitle = (originalTitle: string, language: Language): string => {
    const t = translations[language];

    const titleMap: { [key: string]: string } = {
        // Map for mediaList.json sections
        'This Christmas': t.thisChristmas,
        'Oscar Films': t.oscarFilms,
        'Bingeworthy TV Shows': t.bingeworthyTVShows,
        "Today's Picks for You": t.todaysPicksForYou,
        "New": t.new,

        // Map for upcomingList.json sections
        'Coming Soon': t.comingSoon,
        'This Week': t.thisWeek,
        'Worth the Hype': t.worthTheHype,

        'History': t.History,
        'Search Results': t.searchResults,
    };

    return titleMap[originalTitle] || originalTitle;
};
