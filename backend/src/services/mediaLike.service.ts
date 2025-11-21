import MediaLike from '../models/MediaLike.model';

export const toggleMediaLike = async (mediaId: string, userId: string) => {
    try {
        // Tìm like hiện tại
        const existingLike = await MediaLike.findOne({ user: userId, media: mediaId });

        let isLiked: boolean;
        if (existingLike) {
            // Unlike - xóa like
            await MediaLike.deleteOne({ _id: existingLike._id });
            isLiked = false;
        } else {
            // Like - tạo mới
            await MediaLike.create({ user: userId, media: mediaId });
            isLiked = true;
        }

        // Đếm tổng số likes sau khi toggle
        const likeCount = await MediaLike.countDocuments({ media: mediaId });

        return { isLiked, likeCount };
    } catch (error: any) {
        console.error('Error in toggleMediaLike service:', error);
        throw new Error(`Failed to toggle media like: ${error.message}`);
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
