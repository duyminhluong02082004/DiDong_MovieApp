import { z } from 'zod';

export const toggleMediaLikeSchema = z.object({
    params: z.object({
        mediaId: z.string().min(1, 'Media ID is required'),
    }),
});
