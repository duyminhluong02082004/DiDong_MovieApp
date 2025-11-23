import User from '../models/User.model';
import { IUser } from '../interfaces/IUser';
import jwt from 'jsonwebtoken';

const generateToken = (userId: string) => {
    return jwt.sign({ userId }, process.env['JWT_SECRET'], { expiresIn: '1d' });
};

const register = async (userData: any) => {
    const { username, email, password } = userData;
    try {
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            throw Object.assign(new Error('User with given email already exists'), { statusCode: 400 });
        }

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            throw Object.assign(new Error('User with given username already exists'), { statusCode: 400 });
        }

        const profileImage = `https://api.dicebear.com/7.x/avataaars/png?seed=${username}`;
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
            throw Object.assign(new Error('User with given email does not exist'), { statusCode: 400 });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw Object.assign(new Error('Invalid password'), { statusCode: 400 });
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

const resetPassword = async (resetData: any) => {
    const { email, newPassword } = resetData;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            throw Object.assign(new Error('User with given email does not exist'), { statusCode: 400 });
        }

        // Cập nhật password mới
        user.password = newPassword;
        await user.save();

        return {
            message: 'Password reset successfully',
        };
    } catch (error) {
        throw error;
    }
};

export { register, login, resetPassword };
