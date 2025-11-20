import MediaLike from '../models/MediaLike.model';

export const toggleMediaLike = async (mediaId: string, userId: string) => {
    // Tìm like hiện tại
    const existingLike = await MediaLike.findOne({ user: userId, media: mediaId });

    if (existingLike) {
        // Unlike - xóa like
        await MediaLike.deleteOne({ _id: existingLike._id });
        return { isLiked: false };
    } else {
        // Like - tạo mới
        await MediaLike.create({ user: userId, media: mediaId });
        return { isLiked: true };
    }
};

export const getMediaLikeStatus = async (mediaId: string, userId: string) => {
    const existingLike = await MediaLike.findOne({ user: userId, media: mediaId });
    const likeCount = await MediaLike.countDocuments({ media: mediaId });

    return {
        isLiked: !!existingLike,
        likeCount,
    };
};
