import Episode from '../models/Episode.js';
import { v2 as cloudinary } from 'cloudinary';

const addEpisode = async (req, res) => {
    const episodeTitle = req.body.episodeTitle;
    const episodeDescription = req.body.episodeDescription;
    const episodeNumber = req.body.episodeNumber;
    const episodeThumbnail = req.files.image[0];
    const videoUrl = req.files.video[0];

    if (!episodeTitle || !episodeNumber || !episodeDescription) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const existingEpisode = await Episode.findOne({ episodeTitle, episodeNumber });
    if (existingEpisode) {
        return res.status(400).json({ error: 'Episode with given title and number already exists' });
    }

    const imageRes = await cloudinary.uploader.upload(episodeThumbnail.path, {
        resource_type: 'image',
        upload_preset: 'MovieApp_Images',
        folder: 'Images',
    });
    const videoRes = await cloudinary.uploader.upload(videoUrl.path, {
        resource_type: 'video',
        upload_preset: 'MovieApp_Videos',
        folder: 'Videos',
    });
    const duration = `${Math.floor(videoRes.duration / 60)}:${Math.floor(videoRes.duration % 60)}`;

    const newEpisode = new Episode({
        episodeTitle,
        episodeDescription,
        episodeNumber,
        duration,
        episodeThumbnail: imageRes.secure_url,
        videoUrl: videoRes.secure_url,
    });

    await newEpisode.save();

    res.status(201).json({ episode: newEpisode });
};

export { addEpisode };
