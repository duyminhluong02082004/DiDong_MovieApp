import { v2 as cloudinary } from 'cloudinary';

const uploadToCloudinary = async (file: any, resourceType: 'image' | 'video') => {
    const uploadPresets = {
        resource_type: resourceType,
        upload_preset: resourceType === 'image' ? 'MovieApp_Images' : 'MovieApp_Videos',
        folder: resourceType === 'image' ? 'Images' : 'Videos',
    };

    try {
        const result = await cloudinary.uploader.upload(file.path, uploadPresets);
        return result.secure_url;
    } catch (error) {
        throw new Error('Error uploading to Cloudinary');
    }
};

const getPublicIdFromUrl = (url: string): string | null => {
    if (!url) return null;
    const parts = url.split('/');
    const fileName = parts.pop();
    if (!fileName) return null;
    const [publicId] = fileName.split('.');
    const folder = parts.slice(-2).join('/');
    return `${folder}/${publicId}`;
};

const deleteFromCloudinary = async (url: string, resourceType: 'image' | 'video' = 'image') => {
    try {
        const publicId = getPublicIdFromUrl(url);
        if (!publicId) throw new Error('Invalid Cloudinary URL');

        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
        return { success: true };
    } catch (error) {
        throw new Error(`Error deleting from Cloudinary: ${error}`);
    }
};

export { uploadToCloudinary, getPublicIdFromUrl, deleteFromCloudinary };
