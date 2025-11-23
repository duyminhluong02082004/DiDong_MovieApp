import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB } from '../libs/mongodb';

import User from '../models/User.model';
import Media from '../models/Media.model';
import Season from '../models/Season.model';
import Episode from '../models/Episode.model';

async function ensureImporterUser() {
    const email = process.env['USER_EMAIL'] || 'importer@local';
    let user = await User.findOne({ email }).exec();
    if (!user) {
        // Try to find by username as fallback
        user = await User.findOne({ username: 'admin' }).exec();
        if (!user) {
            user = new User({
                username: 'admin',
                email,
                password: process.env['USER_PASSWORD'] || 'password',
                profileImage: `https://api.dicebear.com/7.x/avataaars/png?seed=admin`,
            });
            await user.save();
            console.log(`Created importer user: ${email}`);
        } else {
            console.log(`Found existing admin user`);
        }
    } else {
        console.log(`Found existing importer user: ${email}`);
    }
    return user;
}

async function importData() {
    await connectDB();

    const importer = await ensureImporterUser();
    const uploadedBy = importer._id;

    const dataPath = path.join(__dirname, '..', '..', 'scripts', 'data.json');
    if (!fs.existsSync(dataPath)) {
        console.error('data.json not found at', dataPath);
        process.exit(1);
    }

    const raw = fs.readFileSync(dataPath, 'utf8');
    const items = JSON.parse(raw);

    for (const item of items) {
        try {
            console.log(`Processing: ${item.title} (${item.type})`);

            const baseMediaData: any = {
                category: item.category,
                type: item.type,
                title: item.title,
                description: item.description,
                releaseYear: Number(item.releaseYear),
                ageRestriction: item.ageRestriction,
                genres: Array.isArray(item.genres) ? item.genres : undefined,
                thumbnail: item.thumbnail,
                trailer: item.trailer,
                uploadedBy,
            };

            if (item.type === 'MOVIE') {
                await processMovie(item, baseMediaData);
            } else if (item.type === 'TV_SERIES') {
                await processTVSeries(item, baseMediaData);
            } else {
                console.warn(`Unknown media type for ${item.title}: ${item.type}`);
            }
        } catch (err) {
            console.error('Error inserting item', item.title, err);
        }
    }

    console.log('Import complete');
    mongoose.disconnect();
}

async function processMovie(item: any, mediaData: any) {
    const epBody = item.episode || {};
    const epData: any = {
        duration: epBody.duration ? Number(epBody.duration) : undefined,
        videoUrl: epBody.videoUrl || undefined,
        subtitle: epBody.subtitle || undefined,
    };

    const ep = await Episode.create(epData);
    mediaData.episode = ep._id;

    if (item.releaseDate) {
        mediaData.releaseDate = item.releaseDate;
        console.log(`Inserted UPCOMING: ${item.title}`);
    } else {
        console.log(`Inserted MOVIE: ${item.title} (episodeId=${ep._id})`);
    }

    await Media.create(mediaData);
}

async function processTVSeries(item: any, mediaData: any) {
    const media = new Media(mediaData);
    await media.save({ validateBeforeSave: false });

    media.seasons = [];

    if (Array.isArray(item.seasons)) {
        const seasonIds = await Promise.all(
            item.seasons.map(async (s: any) => {
                const season = await Season.create({ seasonName: s.seasonName, media: media._id, episodes: [] });

                if (Array.isArray(s.episodes)) {
                    const episodeIds = await Promise.all(
                        s.episodes.map((e: any) =>
                            Episode.create({
                                title: e.title,
                                description: e.description,
                                number: e.number,
                                thumbnail: e.thumbnail,
                                duration: e.duration,
                                videoUrl: e.videoUrl,
                                subtitle: e.subtitle,
                                season: season._id,
                            }).then((ep) => ep._id),
                        ),
                    );

                    season.episodes = episodeIds as any;
                    await season.save();
                }

                return season._id;
            }),
        );

        media.seasons = seasonIds as any;
        await media.save();
    }

    console.log(`Inserted TV_SERIES: ${media.title} (seasons=${media.seasons.length})`);
}

importData().catch((err) => {
    console.error(err);
    process.exit(1);
});
