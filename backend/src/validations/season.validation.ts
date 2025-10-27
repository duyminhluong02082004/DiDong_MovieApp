import Joi from 'joi';

const seasonSchema = Joi.object({
    seasonName: Joi.string().required(),
});

export { seasonSchema };
