import { getAIRecommendation as getAIResponse } from '../libs/ai';
import Media from '../models/Media.model';
import Message from '../models/Message.model';
import MediaLike from '../models/MediaLike.model';
import MediaComment from '../models/MediaComment.model';

const sendMessage = async (userId: string, content: string) => {
    try {
        // Save user message
        const userMessage = new Message({
            user: userId,
            sender: 'user',
            content,
        });
        await userMessage.save();

        // Get conversation history (last 10 messages)
        const messageHistory = await Message.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('recommendedMedia', 'title');

        // Fetch user's liked or saved media for context
        const userLikes = await MediaLike.find({ user: userId }).select('media').limit(20);
        const userComments = await MediaComment.find({ user: userId }).select('media').limit(20);

        // Get unique media IDs from likes and comments
        const mediaIds = new Set<string>();
        userLikes.forEach((like) => mediaIds.add(like.media));
        userComments.forEach((comment) => mediaIds.add(comment.media));

        // Fetch media details for context
        const userMedia = await Media.find({ _id: { $in: Array.from(mediaIds) } }).select('title genres description');

        // Build prompt for AI
        let prompt = 'You are a helpful movie and TV series recommendation assistant. ';
        prompt += `Available movies/series in database: `;

        // Get all available media from database for recommendations (exclude upcoming)
        const allMediaInDb = await Media.find({ releaseDate: { $exists: false } }).select(
            'title genres description type releaseYear',
        );
        const mediaDatabase = allMediaInDb
            .map((m) => `"${m.title}" (${m.type}, ${(m.genres as string[])?.join('/')}, ${m.releaseYear})`)
            .join(', ');
        prompt += `${mediaDatabase}. `;

        // Get upcoming media separately
        const upcomingMedia = await Media.find({ releaseDate: { $exists: true } }).select(
            'title genres type releaseDate',
        );
        if (upcomingMedia.length > 0) {
            const upcomingList = upcomingMedia
                .map(
                    (m) =>
                        `"${m.title}" (${m.type}, ${(m.genres as string[])?.join('/')}, releasing on ${m.releaseDate})`,
                )
                .join(', ');
            prompt += `Upcoming releases (not yet available to watch): ${upcomingList}. `;
        }

        if (userMedia.length > 0) {
            const mediaList = userMedia.map((m) => `${m.title} (${(m.genres as string[])?.join(', ')})`).join(', ');
            prompt += `The user has liked or commented on these movies/series: ${mediaList}. `;
        }

        // Add conversation history
        if (messageHistory.length > 1) {
            prompt += 'Previous conversation: ';
            messageHistory.reverse().forEach((msg: any) => {
                prompt += `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.content}. `;
            });
        }

        prompt += `User's current message: ${content}. `;
        prompt += `Current date and time: ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' })}. `;
        prompt += `Instructions: `;
        prompt += `1. You are a versatile AI assistant that can discuss ANY topic - movies, science, math, history, current events, personal advice, technology, or anything else the user asks about. `;
        prompt += `2. When users ask about movies/series to watch NOW, ONLY recommend titles from the available database list (without releaseDate). `;
        prompt += `3. You can mention upcoming releases when asked about future releases, but clarify they're not yet available to watch. `;
        prompt += `4. Base movie recommendations on the user's liked/commented media and preferences when available. `;
        prompt += `5. For non-movie questions, provide accurate, helpful, and comprehensive answers using your general knowledge. `;
        prompt += `6. Be conversational, friendly, and natural in all responses regardless of topic. `;
        prompt += `7. When recommending movies, mention genre and year to help identification.`;

        const aiResponse = await getAIResponse(prompt);

        if (!aiResponse) {
            throw Object.assign(new Error('Failed to get AI response'), { statusCode: 500 });
        }

        // Try to extract movie/series recommendations from AI response
        const recommendedMedia: any[] = [];
        const allMedia = await Media.find();
        for (const media of allMedia) {
            if (aiResponse.toLowerCase().includes(media.title.toLowerCase())) {
                recommendedMedia.push(media);
            }
        }

        // Save AI response
        const aiMessage = new Message({
            user: userId,
            sender: 'ai',
            content: aiResponse,
            recommendedMedia: recommendedMedia.length > 0 ? recommendedMedia : undefined,
            recipient: userId,
        });
        await aiMessage.save();

        return {
            userMessage,
            aiMessage: await Message.findById(aiMessage._id).populate({
                path: 'recommendedMedia',
                populate: [
                    { path: 'uploadedBy', select: 'username email' },
                    { path: 'episode' },
                    {
                        path: 'seasons',
                        select: 'seasonName episodes',
                        populate: { path: 'episodes' },
                    },
                ],
            }),
        };
    } catch (error) {
        throw error;
    }
};

const getMessageHistory = async (userId: string, page: number = 1, limit: number = 20) => {
    try {
        const skip = (page - 1) * limit;
        const messages = await Message.find({ user: userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate({
                path: 'recommendedMedia',
                populate: [
                    { path: 'uploadedBy', select: 'username email' },
                    { path: 'episode' },
                    {
                        path: 'seasons',
                        select: 'seasonName episodes',
                        populate: { path: 'episodes' },
                    },
                ],
            });

        const total = await Message.countDocuments({ user: userId });

        return {
            result: messages.reverse(),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    } catch (error) {
        throw error;
    }
};

const clearMessageHistory = async (userId: string) => {
    try {
        await Message.deleteMany({ user: userId });
        return { message: 'Message history cleared' };
    } catch (error) {
        throw error;
    }
};

export { sendMessage, getMessageHistory, clearMessageHistory };
