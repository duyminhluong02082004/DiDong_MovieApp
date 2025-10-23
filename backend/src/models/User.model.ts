import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../interfaces/IUser';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true, minLength: 6 },
        profileImage: { type: String, default: '' },

        uploadedMedias: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],
        likedMedias: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],
        savedMedias: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],
        watchedMedias: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],

        likedEpisodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }],
        savedEpisodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }],
        watchedEpisodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }],

        comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
    },
    { timestamps: true },
);

userSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

userSchema.methods['comparePassword'] = async function (userPassword: string): Promise<boolean> {
    return await bcrypt.compare(userPassword, this['password']);
};

const User = mongoose.model<IUser>('User', userSchema);

export default User;
