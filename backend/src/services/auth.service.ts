import User from '../models/User.model';
import ApiError from '../utils/apiError';
import { IUser } from '../interfaces/IUser';
import jwt from 'jsonwebtoken';

const generateToken = (userId: string) => {
    return jwt.sign({ userId }, process.env['JWT_SECRET'], { expiresIn: '7d' });
};

const register = async (userData: any) => {
    const { username, email, password } = userData;
    try {
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            throw new ApiError(400, 'User with given email already exists');
        }

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            throw new ApiError(400, 'User with given username already exists');
        }

        const profileImage = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
        const newUser: IUser = new User({ username, email, password, profileImage });
        await newUser.save();

        const token = generateToken(newUser._id as string);
        return {
            token,
            user: newUser,
        };
    } catch (error) {
        throw error;
    }
};

const login = async (userData: any) => {
    const { email, password } = userData;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            throw new ApiError(400, 'User with given email does not exist');
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new ApiError(400, 'Invalid password');
        }

        const token = generateToken(user._id as string);
        return {
            token,
            user,
        };
    } catch (error) {
        throw error;
    }
};

export { register, login };
