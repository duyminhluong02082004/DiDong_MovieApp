import Joi from 'joi';

const mediaSchema = Joi.object({
    type: Joi.string().valid('MOVIE', 'TV_SERIES').required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    releaseYear: Joi.number().required(),
    ageRestriction: Joi.string().required(),
});

export { mediaSchema };
