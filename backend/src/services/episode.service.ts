import { Types } from 'mongoose';
import Episode from '../models/Episode.model';
import Season from '../models/Season.model';
import { v2 as cloudinary } from 'cloudinary';

const add = async (req: any) => {
    const title = req.body.title;
    const description = req.body.description;
    const number = req.body.number;
    const thumbnail = req.files?.thumbnail[0];
    const video = req.files?.video[0];
    const seasonId = req.body.seasonId;

    try {
        const season = await Season.findById(seasonId);
        if (!season) {
            throw Object.assign(new Error('Season not found'), { statusCode: 400 });
        }

        const existingEpisode = await Episode.findOne({ title, number, season: seasonId });
        if (existingEpisode) {
            throw Object.assign(new Error('Episode already exists'), { statusCode: 400 });
        }

        if (!thumbnail || !video) {
            throw Object.assign(new Error('Thumbnail and video files are required'), { statusCode: 400 });
        }

        const imageRes = await cloudinary.uploader.upload(thumbnail.path, {
            resource_type: 'image',
            upload_preset: 'MovieApp_Images',
            folder: 'Images',
        });
        const videoRes = await cloudinary.uploader.upload(video.path, {
            resource_type: 'video',
            upload_preset: 'MovieApp_Videos',
            folder: 'Videos',
        });
        const duration = `${Math.floor(videoRes['duration'] / 60)}:${Math.floor(videoRes['duration'] % 60)}`;

        const newEpisode = new Episode({
            title,
            description,
            number,
            duration,
            thumbnail: imageRes.secure_url,
            videoUrl: videoRes.secure_url,
            season: season._id,
        });
        await newEpisode.save();

        season.episodes = season.episodes || [];
        season.episodes.push(newEpisode._id as Types.ObjectId);
        await season.save();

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
