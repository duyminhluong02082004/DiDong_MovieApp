import { callAIChat, callGetAllMessageByUser } from '@/api/ai.api';
import { IMessage } from '@/types/backend';
import { create } from 'zustand';

interface AIState {
    messages: IMessage[];
    isLoading: boolean;
    page: number;
    totalPages: number;
    hasMore: boolean;

    sendMessage: (content: string) => Promise<{ success: boolean; message?: string }>;
    clearMessages: () => void;
    loadMessages: () => Promise<void>;
    fetchMessages: (page?: number) => Promise<void>;
    loadMoreMessages: () => Promise<void>;
}

export const useAIStore = create<AIState>((set, get) => ({
    messages: [],
    isLoading: false,
    page: 1,
    totalPages: 1,
    hasMore: false,

    sendMessage: async (content: string) => {
        set({ isLoading: true });

        try {
            const response = await callAIChat(content);
            const data = response.data;

            if (data.data?.aiMessage?.content) {
                const userResponse = data.data.userMessage;
                const aiResponse = data.data.aiMessage;

                set({
                    messages: [...get().messages, userResponse, aiResponse],
                    isLoading: false,
                });

                return {
                    success: true,
                    message: data.message,
                };
            } else {
                throw new Error('Invalid response from AI');
            }
        } catch (error: any) {
            set({ isLoading: false });

            const message = error.response?.data?.message || error.message || 'AI chat failed';
            return { success: false, message };
        }
    },

    clearMessages: () => {
        set({ messages: [], page: 1, totalPages: 1, hasMore: false });
    },

    loadMessages: async () => {
        try {
            // Fetch from API only
            await get().fetchMessages(1);
        } catch (error) {
            console.error('Failed to load AI messages:', error);
        }
    },

    fetchMessages: async (page = 1) => {
        try {
            set({ isLoading: true });
            const response = await callGetAllMessageByUser(page, 20);
            const data = response.data;

            if (data.data?.result) {
                const newMessages = data.data.result;
                const pagination = data.data.pagination;

                set({
                    messages: page === 1 ? newMessages : [...get().messages, ...newMessages],
                    page: pagination.page,
                    totalPages: pagination.totalPages,
                    hasMore: pagination.page < pagination.totalPages,
                    isLoading: false,
                });
            }
        } catch (error) {
            console.error('Failed to fetch messages:', error);
            set({ isLoading: false });
        }
    },

    loadMoreMessages: async () => {
        const { hasMore, page, isLoading } = get();
        if (!hasMore || isLoading) return;

        await get().fetchMessages(page + 1);
    },
}));
