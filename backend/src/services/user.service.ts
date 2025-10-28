import User from '../models/User.model';
import { uploadToCloudinary } from './cloud.service';

const update = async (req: any) => {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-password');
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    try {
        if (req.body.username) user.username = req.body.username;
        if (req.body.email) user.email = req.body.email;
        if (req.file?.image?.[0]) {
            user.profileImage = await uploadToCloudinary(req.file.image[0], 'image');
        }

        await user.save();
        return { updatedUser: user };
    } catch (error) {
        throw error;
    }
};

export { update };