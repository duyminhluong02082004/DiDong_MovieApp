import MediaComment from '../models/MediaComment.model';
import { Types } from 'mongoose';

export const createComment = async (userId: string, mediaId: string, content: string) => {
    // mediaId là string từ JSON file (media-1, media-2...), không cần check trong DB
    const comment = await MediaComment.create({
        user: userId,
        media: mediaId,
        content,
    });

    return await comment.populate('user', 'username avatar');
};

export const getCommentsByMedia = async (mediaId: string) => {
    const comments = await MediaComment.find({ media: mediaId })
        .populate('user', 'username avatar')
        .sort({ createdAt: -1 });

    return comments;
};

export const deleteComment = async (commentId: string, userId: string) => {
    const comment = await MediaComment.findById(commentId);

    if (!comment) {
        throw new Error('Comment not found');
    }

    // Chỉ user tạo comment mới được xóa
    if (comment.user.toString() !== userId) {
        throw new Error('Not authorized to delete this comment');
    }

    await MediaComment.findByIdAndDelete(commentId);
    return { message: 'Comment deleted successfully' };
};

export const toggleCommentLike = async (commentId: string, userId: string) => {
    const comment = await MediaComment.findById(commentId);

    if (!comment) {
        throw new Error('Comment not found');
    }

    const userObjectId = new Types.ObjectId(userId);
    const likeIndex = comment.likes.findIndex((id) => id.equals(userObjectId));

    if (likeIndex > -1) {
        // Unlike
        comment.likes.splice(likeIndex, 1);
    } else {
        // Like
        comment.likes.push(userObjectId);
    }

    await comment.save();
    return await comment.populate('user', 'username avatar');
};

export const getCommentLikeStatus = async (commentId: string, userId: string) => {
    const comment = await MediaComment.findById(commentId);
    if (!comment) {
        throw new Error('Comment not found');
    }

    const userObjectId = new Types.ObjectId(userId);
    const isLiked = comment.likes.some((id) => id.equals(userObjectId));

    return {
        isLiked,
        likeCount: comment.likes.length,
    };
};
