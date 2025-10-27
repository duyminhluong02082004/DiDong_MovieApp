import Media from '../models/Media.model';
import { uploadToCloudinary, deleteFromCloudinary } from './cloud.service';

const add = async (req: any) => {
    const type = req.body.type;
    const title = req.body.title;
    const description = req.body.description;
    const releaseYear = req.body.releaseYear;
    const ageRestriction = req.body.ageRestriction;
    const uploadedBy = req.user._id;
    const thumbnail = req.files?.thumbnail?.[0];
    const trailer = req.files?.trailer?.[0];
    const genres = req.body.genres ? req.body.genres : null;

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
            type,
            title,
            description,
            releaseYear: Number(releaseYear),
            ageRestriction,
            uploadedBy,
        };
        if (thumbnailUrl) mediaData.thumbnail = thumbnailUrl;
        if (trailerUrl) mediaData.trailer = trailerUrl;
        if (genres) mediaData.genres = genres.split(',').map((g: string) => ({ name: g.trim() }));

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
    const filter: any = {};

    if (query.uploadedBy) {
        filter.uploadedBy = query.uploadedBy;
    }
    if (query.type) {
        filter.type = query.type;
    }
    if (query.title) {
        filter.title = { $regex: query.title, $options: 'i' };
    }
    if (query.releaseYear) {
        filter.releaseYear = Number(query.releaseYear);
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const medias = await Media.find(filter)
        .populate('uploadedBy', 'username email')
        .populate({
            path: 'seasons',
            select: 'seasonName',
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
        const media = await Media.findById(id).populate('uploadedBy', 'username email').populate({
            path: 'seasons',
            select: 'seasonName',
        });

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

export { add, update, remove, getAll, getById, getAllReviewsByMediaId };
