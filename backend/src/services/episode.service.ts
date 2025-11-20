import { Types } from 'mongoose';
import Episode from '../models/Episode.model';
import Season from '../models/Season.model';
import { v2 as cloudinary } from 'cloudinary';
import { uploadToCloudinary, deleteFromCloudinary } from './cloud.service';

const add = async (req: any) => {
    const title = req.body.title;
    const description = req.body.description;
    const number = req.body.number;
    const thumbnail = req.files?.thumbnail?.[0];
    const video = req.files?.video?.[0];
    const subtitleFile = req.files?.subtitle?.[0];
    const seasonId = req.body.seasonId;

    try {
        const season = seasonId
            ? await Season.findById(seasonId).populate({ path: 'media', select: 'type' })
            : null;
        if (seasonId && !season) {
            throw Object.assign(new Error('Season not found'), { statusCode: 400 });
        }

        // Determine required fields depending on whether this episode belongs to a TV series season
        const belongsToTvSeries = Boolean(season && (season as any).media && (season as any).media.type === 'TV_SERIES');

        if (belongsToTvSeries) {
            // For TV series episodes, these fields are required
            if (!title) throw Object.assign(new Error('title is required for TV series episodes'), { statusCode: 400 });
            if (!description) throw Object.assign(new Error('description is required for TV series episodes'), { statusCode: 400 });
            if (!number) throw Object.assign(new Error('number is required for TV series episodes'), { statusCode: 400 });
            if (!thumbnail) throw Object.assign(new Error('thumbnail file is required for TV series episodes'), { statusCode: 400 });
            if (!video) throw Object.assign(new Error('video file is required for TV series episodes'), { statusCode: 400 });

            // prevent duplicate episode in same season by number or title
            const existingEpisode = await Episode.findOne({
                season: seasonId,
                $or: [{ number }, { title }],
            });
            if (existingEpisode) {
                throw Object.assign(new Error('Episode already exists in this season'), { statusCode: 400 });
            }
        } else {
            // For standalone/movie episodes, only video is required
            if (!video) {
                throw Object.assign(new Error('video file is required for episodes'), { statusCode: 400 });
            }
        }

        let imageRes: any = null;
        if (thumbnail) {
            imageRes = await cloudinary.uploader.upload(thumbnail.path, {
                resource_type: 'image',
                upload_preset: 'MovieApp_Images',
                folder: 'Images',
            });
        }

        const videoRes = await cloudinary.uploader.upload(video.path, {
            resource_type: 'video',
            upload_preset: 'MovieApp_Videos',
            folder: 'Videos',
        });

        // store duration as minutes (rounded)
        const videoDurationSec = Number(videoRes['duration']) || 0;
        const durationMinutes = Math.max(1, Math.round(videoDurationSec / 60));

        let subtitleUrl: string | undefined;
        if (subtitleFile) {
            subtitleUrl = await uploadToCloudinary(subtitleFile, 'video');
        }

        const newEpisode = new Episode({
            title: title || undefined,
            description: description || undefined,
            number: number || undefined,
            duration: durationMinutes,
            thumbnail: imageRes?.secure_url || undefined,
            videoUrl: videoRes.secure_url,
            subtitle: subtitleUrl,
            season: season ? season._id : undefined,
        });
        await newEpisode.save();

        if (season) {
            season.episodes = season.episodes || [];
            season.episodes.push(newEpisode._id as Types.ObjectId);
            await season.save();
        }

        return { newEpisode };
    } catch (error) {
        throw error;
    }
};

const getAll = async (query: any) => {
    const filter: any = {};

    if (query.seasonId) {
        filter.season = query.seasonId;
    }
    if (query.title) {
        filter.title = { $regex: query.title, $options: 'i' };
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const episodes = await Episode.find(filter)
        .populate('season', 'seasonName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Episode.countDocuments(filter);

    return {
        result: episodes,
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
        const episode = await Episode.findById(id).populate('season', 'seasonName');

        if (!episode) {
            throw Object.assign(new Error('Episode not found'), { statusCode: 404 });
        }

        return episode;
    } catch (error) {
        throw error;
    }
};

export { add, getAll, getById };

const update = async (req: any) => {
    const episodeId = req.params.id;
    const title = req.body.title;
    const description = req.body.description;
    const number = req.body.number;
    const thumbnail = req.files?.thumbnail?.[0];
    const video = req.files?.video?.[0];
    const subtitleFile = req.files?.subtitle?.[0];

    const episode = await Episode.findById(episodeId);
    if (!episode) throw Object.assign(new Error('Episode not found'), { statusCode: 404 });

    // prevent duplicate number/title in same season when changing them
    if ((episode as any).season && (number || title)) {
        const conflictQuery: any = { season: (episode as any).season };
        if (number) conflictQuery.number = number;
        if (title) conflictQuery.title = title;
        const existing = await Episode.findOne({ _id: { $ne: episodeId }, ...conflictQuery });
        if (existing) throw Object.assign(new Error('Another episode with same number/title exists in this season'), { statusCode: 400 });
    }

    if (thumbnail) {
        // upload new thumbnail
        const imgRes: any = await cloudinary.uploader.upload(thumbnail.path, {
            resource_type: 'image',
            upload_preset: 'MovieApp_Images',
            folder: 'Images',
        });
        if (episode.thumbnail) await deleteFromCloudinary(episode.thumbnail, 'image');
        episode.thumbnail = imgRes.secure_url;
    }

    if (video) {
        const videoRes = await cloudinary.uploader.upload(video.path, {
            resource_type: 'video',
            upload_preset: 'MovieApp_Videos',
            folder: 'Videos',
        });
        // delete old video
        if (episode.videoUrl) await deleteFromCloudinary(episode.videoUrl, 'video');
        const videoDurationSec = Number(videoRes['duration']) || 0;
        const durationMinutes = Math.max(1, Math.round(videoDurationSec / 60));
        episode.duration = durationMinutes;
        episode.videoUrl = videoRes.secure_url;
    }

    if (subtitleFile) {
        const subtitleUrl = await uploadToCloudinary(subtitleFile, 'video');
        if (episode.subtitle) await deleteFromCloudinary(episode.subtitle, 'video');
        episode.subtitle = subtitleUrl;
    }

    if (title) episode.title = title;
    if (description) episode.description = description;
    if (number) episode.number = number;
    if (req.body.duration) episode.duration = Number(req.body.duration);

    await episode.save();

    return { updatedEpisode: episode };
};

const remove = async (id: string) => {
    const episode = await Episode.findById(id);
    if (!episode) throw Object.assign(new Error('Episode not found'), { statusCode: 404 });

    // delete files
    if (episode.thumbnail) await deleteFromCloudinary(episode.thumbnail, 'image');
    if (episode.videoUrl) await deleteFromCloudinary(episode.videoUrl, 'video');
    if (episode.subtitle) await deleteFromCloudinary(episode.subtitle, 'video');

    // remove from season
    if ((episode as any).season) {
        const season = await Season.findById((episode as any).season);
        if (season && season.episodes) {
            season.episodes = (season.episodes as Types.ObjectId[]).filter((e) => e.toString() !== id);
            await season.save();
        }
    }

    await episode.deleteOne();
    return { message: 'Episode deleted' };
};

export { update, remove };
