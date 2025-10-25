import Episode from '../models/Episode.model';
import { v2 as cloudinary } from 'cloudinary';

const add = async (req: any) => {
    const title = req.body.title;
    const description = req.body.description;
    const number = req.body.number;
    const thumbnail = req.files?.thumbnail[0];
    const video = req.files?.video[0];

    try {
        const existingEpisode = await Episode.findOne({ title, number });
        if (existingEpisode) {
            throw Object.assign(new Error('Episode with given title and number already exists'), { statusCode: 400 });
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
            video: videoRes.secure_url,
        });
        await newEpisode.save();

        return { newEpisode };
    } catch (error) {
        throw error;
    }
};

export { add };
