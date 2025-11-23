import { IAIChatResponse, IBackendRes, IMessage, IModelPaginate } from '@/types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../config/axios-customize';

export const callAIChat = async (content: string) => {
    const token = await AsyncStorage.getItem('token');

    return axios.post<IBackendRes<IAIChatResponse>>(
        '/api/ai/messages',
        { content },
        {
            headers: {
                Authorization: token ? `Bearer ${token}` : '',
            },
        },
    );
};

export const callGetAllMessageByUser = async (page: number, limit: number) => {
    const token = await AsyncStorage.getItem('token');

    return await axios.get<IBackendRes<IModelPaginate<IMessage>>>('/api/ai/messages', {
        params: { page, limit },
        headers: {
            Authorization: token ? `Bearer ${token}` : '',
        },
    });
};
