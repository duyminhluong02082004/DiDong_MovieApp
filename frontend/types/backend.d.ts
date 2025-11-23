export interface IBackendRes<T> {
    statusCode: number | string;
    message: string;
    data?: T;
    error?: any;
}

export interface IModelPaginate<T> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    result: T[];
}

export interface IAccount {
    token: string;
    user: {
        id: string;
        username: string;
        email: string;
        profileImage?: string;
    };
}

export interface IUser {
    id: string;
    username: string;
    email: string;
    profileImage?: string;

    uploadedMedias?: { type: string; title: string; releaseYear: number }[];
    likedMedias?: { type: string; title: string; releaseYear: number }[];
    savedMedias?: { type: string; title: string; releaseYear: number }[];
    watchedMedias?: { type: string; title: string; releaseYear: number }[];

    likedEpisodes?: { title: string; number: number }[];
    savedEpisodes?: { title: string; number: number }[];
    watchedEpisodes?: { title: string; number: number }[];

    comments?: { episode: string; content: string }[];

    createdAt?: Date;
    updatedAt?: Date;
}

export interface IMedia {
    _id: string;
    category: string;
    type: string;
    title: string;
    description: string;
    releaseYear: number;
    ageRestriction: string;
    genres: string[];
    thumbnail?: string;
    trailer?: string;

    episode?: IEpisode;

    seasons?: Season[];
    reviews?: { user: string; rating: number; comment: string }[];
    likes?: { _id: string; username: string }[];
    saved?: { _id: string; username: string }[];

    releaseDate?: string;
    duration?: number;
    nrOfSeasonsPlanned?: number;

    uploadedBy: { _id: string; username: string; email: string };

    createdAt?: Date;
    updatedAt?: Date;
}

export interface Season {
    _id: string;
    seasonName: string;
    episodes: Episode[];
}

export interface IEpisode {
    _id: string;
    title?: string;
    description?: string;
    number?: number;
    thumbnail?: string;

    duration: string;
    subtitle: string;
    videoUrl: string;

    views: number;
    likes?: number;
    saved?: number;
    comments?: { username: string; content: string }[];

    createdAt?: Date;
    updatedAt?: Date;
}

export interface IReview {
    _id: string;
    user: { _id: string; username: string; email: string };
    rating: number;
    comment: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IMessage {
    _id: string;
    user: string;
    sender: string;
    content: string;
    recommendedMedia?: IMedia[];

    createdAt?: Date;
    updatedAt?: Date;
}

export interface IAIChatResponse {
    userMessage: IMessage;
    aiMessage: IMessage;
}
