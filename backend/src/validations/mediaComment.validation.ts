import { z } from 'zod';

export const createCommentSchema = z.object({
    body: z.object({
        mediaId: z.string().min(1, 'Media ID is required'),
        content: z.string().min(1, 'Comment content is required').max(1000, 'Comment is too long'),
    }),
});

export const deleteCommentSchema = z.object({
    params: z.object({
        commentId: z.string().min(1, 'Comment ID is required'),
    }),
});

export const getCommentsSchema = z.object({
    params: z.object({
        mediaId: z.string().min(1, 'Media ID is required'),
    }),
});

export const toggleCommentLikeSchema = z.object({
    params: z.object({
        commentId: z.string().min(1, 'Comment ID is required'),
    }),
});
