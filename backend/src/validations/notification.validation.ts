import Joi from 'joi';

const addNotificationSchema = Joi.object({
    mediaId: Joi.string().required(),
});

export { addNotificationSchema };
