import Joi from 'joi';

const episodeSchema = Joi.object({
    // for TV_SERIES
    title: Joi.string().optional(),
    description: Joi.string().optional(),
    number: Joi.number().integer().min(1).optional(),

    duration: Joi.number().optional(),
    videoUrl: Joi.string().uri().optional(),
    subtitle: Joi.string().optional(),
});

export { episodeSchema };
