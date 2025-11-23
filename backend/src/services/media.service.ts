import Episode from '../models/Episode.model';
import Media from '../models/Media.model';
import Season from '../models/Season.model';
import { uploadToCloudinary, deleteFromCloudinary } from './cloud.service';

const add = async (req: any) => {
    const category = req.body.category;
    const type = req.body.type;
    const title = req.body.title;
    const description = req.body.description;
    const releaseYear = req.body.releaseYear;
    const ageRestriction = req.body.ageRestriction;
    const thumbnail = req.files?.thumbnail?.[0];
    const trailer = req.files?.trailer?.[0];
    const genres = req.body.genres ? req.body.genres : null;
    const uploadedBy = req.user._id;

    try {
        let thumbnailUrl: string | undefined;
        let trailerUrl: string | undefined;
        if (thumbnail) {
            thumbnailUrl = await uploadToCloudinary(thumbnail, 'image');
        }
        if (trailer) {
            trailerUrl = await uploadToCloudinary(trailer, 'video');
        }

        const mediaData: any = {
            category,
            type,
            title,
            description,
            releaseYear: Number(releaseYear),
            ageRestriction,
            uploadedBy,
        };
        if (thumbnailUrl) mediaData.thumbnail = thumbnailUrl;
        if (trailerUrl) mediaData.trailer = trailerUrl;
        if (genres) mediaData.genres = genres.split(',').map((g: string) => g.trim());

        if (type === 'MOVIE') {
            if (req.body.seasons) {
                throw Object.assign(new Error('MOVIE cannot have seasons'), { statusCode: 400 });
            }

            if (req.body.episode) {
                const epBody = req.body.episode;

                if (typeof epBody === 'string') {
                    mediaData.episode = epBody;
                } else if (typeof epBody === 'object') {
                    const epData: any = {
                        duration: Number(epBody.duration),
                        videoUrl: epBody.videoUrl || epBody.video || undefined,
                        subtitle: epBody.subtitle || epBody.subTitle || undefined,
                    };

                    const newEpisode = new Episode(epData);
                    await newEpisode.save();
                    mediaData.episode = newEpisode._id;
                }
            } else {
                const movieVideo = req.files?.video?.[0] || req.files?.movie?.[0] || null;
                const movieSubtitleFile = req.files?.subtitle?.[0] || null;

                if (movieVideo) {
                    const videoRes: any = await uploadToCloudinary(movieVideo, 'video');
                    const durationMinutes = Math.max(1, Math.round(Number(videoRes.duration || 0) / 60));

                    let subtitleUrl: string | undefined;
                    if (movieSubtitleFile) {
                        subtitleUrl = await uploadToCloudinary(movieSubtitleFile, 'video');
                    }

                    const newEpisode = new Episode({
                        duration: durationMinutes,
                        videoUrl: videoRes.secure_url,
                        subtitle: subtitleUrl,
                    });
                    await newEpisode.save();
                    mediaData.episode = newEpisode._id;
                } else if (req.body.videoUrl) {
                    if (!req.body.duration) {
                        throw Object.assign(
                            new Error('duration is required when providing videoUrl for movie episode'),
                            { statusCode: 400 },
                        );
                    }
                    const newEpisode = new Episode({
                        duration: Number(req.body.duration),
                        videoUrl: req.body.videoUrl,
                        subtitle: req.body.subtitle || req.body.subTitle || undefined,
                    });
                    await newEpisode.save();
                    mediaData.episode = newEpisode._id;
                } else {
                    throw Object.assign(
                        new Error('MOVIE must include an episode (provide episode id/object or upload movie video)'),
                        { statusCode: 400 },
                    );
                }
            }
        }

        if (type === 'TV_SERIES') {
            const seasonsInput = req.body.seasons;
            if (!seasonsInput || !Array.isArray(seasonsInput) || seasonsInput.length === 0) {
                throw Object.assign(new Error('TV_SERIES must include seasons array'), { statusCode: 400 });
            }

            const seasonIds: string[] = [];
            const nestedSeasons: any[] = [];
            for (const s of seasonsInput) {
                if (typeof s === 'string') seasonIds.push(s);
                else if (typeof s === 'object') nestedSeasons.push(s);
            }

            if (nestedSeasons.length > 0) {
                const mediaSkeleton = new Media(mediaData);
                await mediaSkeleton.save({ validateBeforeSave: false });

                for (const s of nestedSeasons) {
                    const season = new Season({
                        seasonName: s.seasonName,
                        media: mediaSkeleton._id,
                    });
                    await season.save();

                    if (Array.isArray(s.episodes)) {
                        for (const e of s.episodes) {
                            const epData: any = {
                                title: e.episodeTitle || e.title || undefined,
                                description: e.episodeDescription || e.description || undefined,
                                number: e.episodeNumber || e.number || undefined,
                                duration: e.duration || undefined,
                                thumbnail: e.episodeThumbnail || e.thumbnail || undefined,
                                videoUrl: e.videoUrl || undefined,
                                subtitle: e.subtitle || e.subTitle || undefined,
                                season: season._id,
                            };
                            const ep = new Episode(epData);
                            await ep.save();

                            season.episodes = season.episodes || [];
                            season.episodes.push(ep._id as any);
                        }
                        await season.save();
                    }

                    mediaSkeleton.seasons = mediaSkeleton.seasons || [];
                    mediaSkeleton.seasons.push(season._id as any);
                }

                if (seasonIds.length > 0) {
                    mediaSkeleton.seasons = mediaSkeleton.seasons.concat(seasonIds as any);
                }

                await mediaSkeleton.save();
                return { newMedia: mediaSkeleton };
            }
        }

        const newMedia = new Media(mediaData);
        await newMedia.save();

        return { newMedia };
    } catch (error) {
        throw error;
    }
};

const update = async (req: any) => {
    const mediaId = req.params.id;
    const media = await Media.findById(mediaId);
    if (!media) throw Object.assign(new Error('Media not found'), { statusCode: 404 });

    const thumbnail = req.files?.thumbnail?.[0];
    const trailer = req.files?.trailer?.[0];

    try {
        if (thumbnail) {
            const thumbnailUrl = await uploadToCloudinary(thumbnail, 'image');
            media.thumbnail = thumbnailUrl;
        }
        if (trailer) {
            const trailerUrl = await uploadToCloudinary(trailer, 'video');
            media.trailer = trailerUrl;
        }

        if (req.body.type) media.type = req.body.type;
        if (req.body.title) media.title = req.body.title;
        if (req.body.description) media.description = req.body.description;
        if (req.body.releaseYear) media.releaseYear = Number(req.body.releaseYear);
        if (req.body.ageRestriction) media.ageRestriction = req.body.ageRestriction;

        if (req.body.genres) {
            media.genres = req.body.genres.split(',').map((g: string) => ({ name: g.trim() }));
        }

        await media.save();
        return { updatedMedia: media };
    } catch (error) {
        throw error;
    }
};

const remove = async (id: string) => {
    const media = await Media.findById(id);
    if (!media) throw Object.assign(new Error('Media not found'), { statusCode: 404 });

    try {
        if (media.thumbnail) {
            await deleteFromCloudinary(media.thumbnail, 'image');
        }
        if (media.trailer) {
            await deleteFromCloudinary(media.trailer, 'video');
        }
        await media.deleteOne();

        return { message: 'Media deleted successfully' };
    } catch (error) {
        throw error;
    }
};

const getAll = async (query: any) => {
    await checkAndReleaseMedia();

    const filter: any = {
        releaseDate: { $exists: false },
    };

    if (query.genre) {
        filter.genres = { $in: [query.genre] };
    }
    if (query.type) {
        filter.type = query.type;
    }
    if (query.title) {
        filter.title = { $regex: query.title, $options: 'i' };
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const medias = await Media.find(filter)
        .populate('uploadedBy', 'username email')
        .populate({ path: 'episode' })
        .populate({
            path: 'seasons',
            select: 'seasonName episodes',
            populate: {
                path: 'episodes',
                model: 'Episode',
            },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Media.countDocuments(filter);

    return {
        result: medias,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

const getById = async (id: string) => {
    try {
        const media = await Media.findById(id)
            .populate('uploadedBy', 'username email')
            .populate({
                path: 'seasons',
                select: 'seasonName episodes',
                populate: { path: 'episodes' },
            })
            .populate({ path: 'episode' });

        if (!media) {
            throw Object.assign(new Error('Media not found'), { statusCode: 404 });
        }

        return media;
    } catch (error) {
        throw error;
    }
};

const getAllReviewsByMediaId = async (mediaId: string) => {
    const media = await Media.findById(mediaId).populate({
        path: 'reviews',
        select: 'rating comment createdAt',
        populate: {
            path: 'user',
            select: 'username email',
        },
    });

    if (!media) {
        throw Object.assign(new Error('Media not found'), { statusCode: 404 });
    }

    return media.reviews;
};

const getUpcomingMedia = async (query: any) => {
    await checkAndReleaseMedia();

    const filter: any = {
        releaseDate: { $exists: true, $ne: null },
    };

    if (query.genre) {
        filter.genres = { $in: [query.genre] };
    }
    if (query.type) {
        filter.type = query.type;
    }
    if (query.title) {
        filter.title = { $regex: query.title, $options: 'i' };
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const medias = await Media.find(filter)
        .populate('uploadedBy', 'username email')
        .populate({ path: 'episode' })
        .sort({ releaseDate: 1 })
        .skip(skip)
        .limit(limit);

    const total = await Media.countDocuments(filter);

    return {
        result: medias,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

const checkAndReleaseMedia = async () => {
    const today = new Date();
    const todayString = today.toLocaleDateString('en-CA');

    const mediasToUpdate = await Media.find({
        releaseDate: todayString,
    });

    if (mediasToUpdate.length > 0) {
        await Media.updateMany(
            {
                releaseDate: { $regex: `^${todayString}` },
            },
            {
                $unset: { releaseDate: '' },
                $set: { category: 'New' },
            },
        );
    }
};

export { add, update, remove, getAll, getById, getAllReviewsByMediaId, getUpcomingMedia, checkAndReleaseMedia };
