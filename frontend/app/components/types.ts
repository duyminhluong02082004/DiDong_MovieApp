export type MediaType = 'TV_SERIES' | 'MOVIE';

export type Subtitle = {
    language: string;
    title: string;
    uri: string;
};

export type MediaListData = {
    id: string;
    image: string;
    type: MediaType | string;
};

export type MediaList = {
    id: string;
    title: string;
    data: MediaListData[];
};

export type Episode = {
    id: string;
    episodeTitle: string;
    episodeDescription: string;
    episodeNumber: number;
    duration: number;
    episodeThumbnail: string;
    videoUrl: string;
    subtitle?: string;
    subtitles?: Subtitle[];
};

export type Season = {
    _id?: string;
    seasonName: string;
    episodes: Episode[];
};

export type Media = {
    id: string;
    type: MediaType;
    title: string;
    description: string;
    releaseYear: number;
    ageRestriction: string;
    thumbnail: string;
    trailer: string;
    seasons: Season[];
    videoUrl?: string;
    subtitles?: Subtitle[];
};
