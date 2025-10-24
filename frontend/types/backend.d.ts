export interface IBackendRes<T> {
    error?: string | string[];
    message?: string;
    statusCode: number | string;
    data?: T;
}

export interface IModelPaginate<T> {
    meta: {
        page: number;
        pageSize: number;
        pages: number;
        total: number;
    };
    result: T[];
}

export interface IAccount {
    access_token: string;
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
    profileImage: string;

    uploadedMedias?: { type: string; title: string; releaseYear: number }[];
    likedMedias?: { type: string; title: string; releaseYear: number }[];
    savedMedias?: { type: string; title: string; releaseYear: number }[];
    watchedMedias?: { type: string; title: string; releaseYear: number }[];

    likedEpisodes?: { title: string; number: number }[];
    savedEpisodes?: { title: string; number: number }[];
    watchedEpisodes?: { title: string; number: number }[];

    comments?: { episode: string; content: string }[];

    createdAt: Date;
    updatedAt: Date;
}

export interface IMedia {
    id: string;
    type: string;
    title: string;
    description: string;
    releaseYear: number;
    ageRestriction: string;
    thumbnail?: string;
    trailer?: string;

    genres?: string[];
    seasons?: string[];
    reviews?: { user: string; rating: number; comment: string }[];
    uploadedBy: { id: string; username: string };

    likes?: { id: string; username: string }[];
    saved?: { id: string; username: string }[];

    createdAt: Date;
    updatedAt: Date;
}
