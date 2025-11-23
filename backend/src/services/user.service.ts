import User from '../models/User.model';
import { uploadToCloudinary } from './cloud.service';

const update = async (req: any) => {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-password');
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    try {
        if (req.body.username) user.username = req.body.username;
        if (req.body.email) user.email = req.body.email;
        
        // Chỉ upload image khi có file mới
        if (req.file?.image?.[0]) {
            user.profileImage = await uploadToCloudinary(req.file.image[0], 'image');
        }

        await user.save();
        
        // Trả về user object không có password
        const userObject = user.toObject();
        delete userObject.password;
        
        return { updatedUser: userObject };
    } catch (error) {
        throw error;
    }
};

const getWatchHistory = async (req: any) => {
    const userId = req.user.id;
    const user = await User.findById(userId)
        .select('watchedMedias')
        .populate({
            path: 'watchedMedias',
            select: '_id type title description releaseYear ageRestriction genres thumbnail',
        });

    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    return { watchedMedias: user.watchedMedias || [] };
};

const addToWatchHistory = async (req: any) => {
    const userId = req.user.id;
    const { mediaId } = req.body;

    if (!mediaId) throw Object.assign(new Error('Media ID is required'), { statusCode: 400 });

    const user = await User.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    // Thêm vào watchedMedias nếu chưa có (đưa lên đầu)
    if (!user.watchedMedias) user.watchedMedias = [];
    
    // Xóa mediaId cũ nếu có (để đưa lên đầu)
    user.watchedMedias = user.watchedMedias.filter((id) => id.toString() !== mediaId);
    
    // Thêm vào đầu mảng
    user.watchedMedias.unshift(mediaId);

    // Giới hạn 50 items
    if (user.watchedMedias.length > 50) {
        user.watchedMedias = user.watchedMedias.slice(0, 50);
    }

    await user.save();
    return { success: true };
};

export { update, getWatchHistory, addToWatchHistory };