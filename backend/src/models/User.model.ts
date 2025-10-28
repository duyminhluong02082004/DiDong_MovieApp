import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../interfaces/IUser';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true, minLength: 6 },
        profileImage: { type: String, default: '' },

        uploadedMedias: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }], default: undefined },
        likedMedias: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }], default: undefined },
        savedMedias: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }], default: undefined },
        watchedMedias: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }], default: undefined },

        likedEpisodes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }], default: undefined },
        savedEpisodes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }], default: undefined },
        watchedEpisodes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }], default: undefined },

        comments: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], default: undefined },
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
