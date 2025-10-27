import Joi from 'joi';

const episodeSchema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    number: Joi.number().integer().min(1).required(),
    seasonId: Joi.string().required(),
});

export { episodeSchema };
