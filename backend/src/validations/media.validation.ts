import Joi from 'joi';

const mediaSchema = Joi.object({
    category: Joi.string().required(),
    type: Joi.string().valid('MOVIE', 'TV_SERIES').required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    releaseYear: Joi.number().required(),
    ageRestriction: Joi.string().required(),
    genres: Joi.array().items(Joi.string()).required(),

    // for MOVIE: allow an `episode` id or an episode object in body
    episode: Joi.alternatives(
        Joi.string(),
        Joi.object({
            title: Joi.string().optional(),
            description: Joi.string().optional(),
            number: Joi.number().integer().min(1).optional(),
            duration: Joi.number().required(),
            videoUrl: Joi.string().uri().optional(),
            subtitle: Joi.string().optional(),
        }),
    ).optional(),

    // for TV_SERIES: seasons can be array of ids or nested objects
    seasons: Joi.array().items(Joi.alternatives(Joi.string(), Joi.object())).optional(),
});

export { mediaSchema };
