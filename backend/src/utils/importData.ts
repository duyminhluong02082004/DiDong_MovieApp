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

            const mediaData: any = {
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
                if (item.releaseDate) {
                    mediaData.releaseDate = item.releaseDate;
                    mediaData.duration = item.duration ? Number(item.duration) : undefined;

                    const media = new Media(mediaData);
                    await media.save();

                    console.log(`Inserted UPCOMING: ${media.title} (mediaId=${media._id})`);
                } else {
                    // create episode
                    const epBody = item.episode || {};
                    const epData: any = {
                        duration: epBody.duration ? Number(epBody.duration) : undefined,
                        videoUrl: epBody.videoUrl || undefined,
                        subtitle: epBody.subtitle || undefined,
                    };

                    const ep = new Episode(epData);
                    await ep.save();

                    mediaData.episode = ep._id;

                    const media = new Media(mediaData);
                    await media.save();

                    console.log(`Inserted MOVIE: ${media.title} (mediaId=${media._id}, episodeId=${ep._id})`);
                }
            } else if (item.type === 'TV_SERIES') {
                // create media skeleton without seasons
                const media = new Media(mediaData);
                await media.save({ validateBeforeSave: false });

                media.seasons = [];

                if (Array.isArray(item.seasons)) {
                    for (const s of item.seasons) {
                        const season = new Season({ seasonName: s.seasonName, media: media._id });
                        await season.save();

                        season.episodes = [];

                        if (Array.isArray(s.episodes)) {
                            for (const e of s.episodes) {
                                const epData: any = {
                                    title: e.title,
                                    description: e.description,
                                    number: e.number,
                                    thumbnail: e.thumbnail,
                                    duration: e.duration,
                                    videoUrl: e.videoUrl,
                                    subtitle: e.subtitle,
                                    season: season._id,
                                };

                                const ep = new Episode(epData);
                                await ep.save();
                                season.episodes = season.episodes || [];
                                season.episodes.push(ep._id as any);
                            }
                        }

                        await season.save();
                        media.seasons.push(season._id as any);
                    }
                }

                await media.save();
                console.log(
                    `Inserted TV_SERIES: ${media.title} (mediaId=${media._id}, seasons=${media.seasons.length})`,
                );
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

importData().catch((err) => {
    console.error(err);
    process.exit(1);
});
