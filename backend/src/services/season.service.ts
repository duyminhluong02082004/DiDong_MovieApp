import { Types } from 'mongoose';
import Season from '../models/Season.model';
import Media from '../models/Media.model';
import Episode from '../models/Episode.model';
import { deleteFromCloudinary } from './cloud.service';

const add = async (req: any) => {
    const { seasonName, mediaId } = req.body;

    try {
        const media = await Media.findById(mediaId);
        if (!media) {
            throw Object.assign(new Error('Media not found'), { statusCode: 404 });
        }

        const newSeason = new Season({
            seasonName,
            media: media._id,
        });
        await newSeason.save();

        media.seasons = media.seasons || [];
        media.seasons.push(newSeason._id as Types.ObjectId);
        await media.save();

        return { newSeason };
    } catch (error) {
        throw error;
    }
};

const getAll = async (query: any) => {
    const filter: any = {};
    if (query.mediaId) filter.media = query.mediaId;

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const seasons = await Season.find(filter)
        .populate('media', 'title')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Season.countDocuments(filter);

    return {
        result: seasons,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
};

const getById = async (id: string) => {
    const season = await Season.findById(id).populate({ path: 'episodes' }).populate('media', 'title');
    if (!season) throw Object.assign(new Error('Season not found'), { statusCode: 404 });
    return season;
};

const update = async (req: any) => {
    const seasonId = req.params.id;
    const { seasonName } = req.body;
    const season = await Season.findById(seasonId);
    if (!season) throw Object.assign(new Error('Season not found'), { statusCode: 404 });

    if (seasonName) season.seasonName = seasonName;
    await season.save();
    return { updatedSeason: season };
};

const remove = async (id: string) => {
    const season = await Season.findById(id);
    if (!season) throw Object.assign(new Error('Season not found'), { statusCode: 404 });

    // delete episodes and their files
    if (season.episodes && season.episodes.length > 0) {
        const eps = await Episode.find({ _id: { $in: season.episodes } });
        for (const e of eps) {
            if (e.thumbnail) await deleteFromCloudinary(e.thumbnail, 'image');
            if (e.videoUrl) await deleteFromCloudinary(e.videoUrl, 'video');
            if (e.subtitle) await deleteFromCloudinary(e.subtitle, 'video');
            await e.deleteOne();
        }
    }

    // remove season from media
    if (season.media) {
        const media = await Media.findById(season.media);
        if (media && media.seasons) {
            media.seasons = (media.seasons as Types.ObjectId[]).filter((s) => s.toString() !== id);
            await media.save();
        }
    }

    await season.deleteOne();
    return { message: 'Season deleted' };
};

export { add, getAll, getById, update, remove };
