import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { useAIStore } from '@/store/useAIStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { IMessage } from '@/types/backend';
import { translations } from '@/utils/translations';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AIAssistant() {
    const { language } = useLanguageStore();
    const { messages, sendMessage, fetchMessages, loadMoreMessages, isLoading, hasMore } = useAIStore();
    const t = translations[language];
    const [inputText, setInputText] = useState('');
    const flatListRef = useRef<FlatList>(null);
    const [shouldScrollToEnd, setShouldScrollToEnd] = useState(true);

    const loadInitialMessages = useCallback(async () => {
        await fetchMessages(1);
        setShouldScrollToEnd(true);
    }, [fetchMessages]);

    // Load messages on mount
    useEffect(() => {
        loadInitialMessages();
    }, [loadInitialMessages]);

    // Reload messages and scroll to end when tab is focused
    useFocusEffect(
        useCallback(() => {
            loadInitialMessages();
        }, [loadInitialMessages]),
    );

    // Auto-scroll to end only when shouldScrollToEnd is true
    useEffect(() => {
        if (messages.length > 0 && shouldScrollToEnd) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages, shouldScrollToEnd]);

    const handleSendMessage = async () => {
        if (!inputText.trim() || isLoading) return;

        const currentInput = inputText.trim();
        setInputText('');

        // Scroll to bottom
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);

        try {
            const result = await sendMessage(currentInput);

            if (!result.success) {
                Alert.alert(
                    language === 'vi' ? 'Lỗi' : 'Error',
                    result.message ||
                        (language === 'vi'
                            ? 'Không thể kết nối với AI. Vui lòng kiểm tra kết nối internet và thử lại.'
                            : 'Unable to connect to AI. Please check your internet connection and try again.'),
                );
            } else {
                // Scroll to bottom after AI response
                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                }, 300);
            }
        } catch (error: any) {
            console.error('AI Chat Error:', error);
            Alert.alert(
                language === 'vi' ? 'Lỗi' : 'Error',
                language === 'vi'
                    ? 'Đã xảy ra lỗi. Vui lòng thử lại sau.'
                    : 'An error occurred. Please try again later.',
            );
        }
    };

    const RenderMessage = ({ item }: { item: IMessage }) => {
        const isUser = item.sender === 'user';
        const messageTime = item.createdAt
            ? new Date(item.createdAt).toLocaleTimeString(language === 'vi' ? 'vi-VN' : 'en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
              })
            : '';

        return (
            <View style={[styles.messageBubble, isUser ? styles.userMessage : styles.aiMessage]}>
                {!isUser && (
                    <View style={styles.aiAvatarContainer}>
                        <MaterialCommunityIcons name="robot" size={24} color="#FFD700" style={styles.aiIcon} />
                    </View>
                )}
                <View style={styles.messageContent}>
                    <View style={isUser ? styles.userMessageText : styles.aiMessageText}>
                        <Text style={styles.messageText}>{item.content}</Text>
                        {messageTime && <Text style={styles.timestamp}>{messageTime}</Text>}
                    </View>

                    {/* Recommended Media */}
                    {!isUser && item.recommendedMedia && item.recommendedMedia.length > 0 && (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.mediaScrollView}
                            contentContainerStyle={styles.mediaScrollContent}
                        >
                            {item.recommendedMedia.map((media) => (
                                <Pressable
                                    key={media._id}
                                    style={styles.mediaCard}
                                    onPress={() => {
                                        const isUpcoming = media.releaseDate != null;
                                        const path = `/${isUpcoming ? 'upcoming' : 'mediaDetails'}/${media._id}`;
                                        router.push(path as any);
                                    }}
                                >
                                    <Image
                                        source={{ uri: media.thumbnail }}
                                        style={styles.mediaThumbnail}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.mediaTitleContainer}>
                                        <Text style={styles.mediaTitle} numberOfLines={2}>
                                            {media.title}
                                        </Text>
                                        <View style={styles.mediaInfoRow}>
                                            <MaterialCommunityIcons name="star" size={12} color="#FFD700" />
                                            <Text style={styles.mediaYear}>{media.releaseYear}</Text>
                                        </View>
                                    </View>
                                </Pressable>
                            ))}
                        </ScrollView>
                    )}
                </View>
            </View>
        );
    };

    const MemoizedRenderMessage = React.memo(RenderMessage);
    MemoizedRenderMessage.displayName = 'RenderMessage';

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ImageBackground source={require('../../assets/images/background.png')} style={styles.backgroundImage}>
                <View style={styles.overlay} />
                <ChristmasSnowfall />
                <KeyboardAvoidingView
                    style={styles.container}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 60}
                >
                    <View style={styles.innerContainer}>
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerContent}>
                                <MaterialCommunityIcons name="robot" size={32} color="#FFD700" />
                                <View style={styles.headerTextContainer}>
                                    <Text style={styles.headerTitle}>{t.aiAssistant}</Text>
                                    <Text style={styles.headerSubtitle}>
                                        {language === 'vi'
                                            ? 'Hỗ trợ tìm kiếm & đề xuất phim'
                                            : 'Movie search & recommendations'}
                                    </Text>
                                </View>
                                <View style={styles.christmasDecor}>
                                    <MaterialCommunityIcons name="snowflake" size={18} color="#87CEEB" />
                                    <MaterialCommunityIcons
                                        name="star"
                                        size={16}
                                        color="#FFD700"
                                        style={{ marginLeft: 8 }}
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Messages List */}
                        <FlatList
                            ref={flatListRef}
                            data={messages}
                            renderItem={({ item }) => <MemoizedRenderMessage item={item} />}
                            keyExtractor={(item) => item._id}
                            contentContainerStyle={styles.messagesList}
                            showsVerticalScrollIndicator={false}
                            inverted={false}
                            onEndReached={() => {
                                if (hasMore && !isLoading) {
                                    loadMoreMessages();
                                }
                            }}
                            onEndReachedThreshold={0.5}
                            onScroll={() => {
                                // Disable auto-scroll when user manually scrolls
                                setShouldScrollToEnd(false);
                            }}
                            scrollEventThrottle={400}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <MaterialCommunityIcons name="robot-happy-outline" size={80} color="#2d7a2d" />
                                    <Text style={styles.emptyTitle}>
                                        {language === 'vi'
                                            ? 'Chào mừng đến với Trợ lý AI!'
                                            : 'Welcome to AI Assistant!'}
                                    </Text>
                                    <Text style={styles.emptySubtext}>
                                        {language === 'vi'
                                            ? 'Hỏi tôi về phim, series, hoặc yêu cầu đề xuất phù hợp với bạn'
                                            : 'Ask me about movies, series, or request recommendations for you'}
                                    </Text>
                                    <View style={styles.examplesContainer}>
                                        <Text style={styles.examplesTitle}>
                                            {language === 'vi' ? 'Ví dụ:' : 'Examples:'}
                                        </Text>
                                        <Text style={styles.exampleText}>
                                            • {language === 'vi' ? 'Tìm phim hành động hay' : 'Find good action movies'}
                                        </Text>
                                        <Text style={styles.exampleText}>
                                            • {language === 'vi' ? 'Đề xuất phim kinh dị' : 'Recommend horror movies'}
                                        </Text>
                                        <Text style={styles.exampleText}>
                                            • {language === 'vi' ? 'Phim nào đang hot?' : 'What movies are trending?'}
                                        </Text>
                                    </View>
                                </View>
                            }
                        />

                        {/* Input Area */}
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder={language === 'vi' ? 'Nhập câu hỏi của bạn...' : 'Type your question...'}
                                placeholderTextColor="#888"
                                value={inputText}
                                onChangeText={setInputText}
                                multiline
                                maxLength={500}
                                editable={!isLoading}
                            />
                            <Pressable
                                style={[
                                    styles.sendButton,
                                    (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                                ]}
                                onPress={handleSendMessage}
                                disabled={!inputText.trim() || isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <MaterialCommunityIcons name="send" size={24} color="#fff" />
                                )}
                            </Pressable>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </ImageBackground>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(10, 15, 10, 0.75)',
    },
    container: {
        flex: 1,
    },
    innerContainer: {
        flex: 1,
    },
    header: {
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        paddingHorizontal: 16,
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    headerTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    headerTitle: {
        color: '#FFD700',
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    headerSubtitle: {
        color: '#c9d1c9',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 2,
    },
    christmasDecor: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    messagesList: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    messageBubble: {
        marginVertical: 8,
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    userMessage: {
        alignSelf: 'flex-end',
        marginLeft: 40,
        maxWidth: '100%',
    },
    aiMessage: {
        alignSelf: 'flex-start',
    },
    aiAvatarContainer: {
        marginRight: 8,
        marginBottom: 2,
    },
    aiIcon: {
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        padding: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.5)',
    },
    messageContent: {
        flex: 1,
        maxWidth: '100%',
    },
    userMessageText: {
        backgroundColor: 'rgba(196, 30, 58, 0.95)',
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderRadius: 20,
        borderTopRightRadius: 4,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.7)',
        ...Platform.select({
            ios: {
                shadowColor: '#c41e3a',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.5,
                shadowRadius: 6,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    aiMessageText: {
        backgroundColor: 'rgba(45, 122, 45, 0.5)',
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderRadius: 20,
        borderTopLeftRadius: 4,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.8)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.4,
                shadowRadius: 6,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    messageText: {
        color: '#fff',
        fontSize: 16,
        lineHeight: 24,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    timestamp: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 10,
        marginTop: 6,
        fontWeight: '600',
        alignSelf: 'flex-end',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingTop: 80,
    },
    emptyTitle: {
        color: '#FFD700',
        fontSize: 26,
        fontWeight: '900',
        marginTop: 24,
        marginBottom: 14,
        textAlign: 'center',
        textShadowColor: 'rgba(255, 215, 0, 0.7)',
        textShadowOffset: { width: 0, height: 3 },
        textShadowRadius: 6,
        letterSpacing: 0.5,
    },
    emptySubtext: {
        color: '#c9d1c9',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    examplesContainer: {
        backgroundColor: 'rgba(45, 122, 45, 0.25)',
        padding: 24,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.4)',
        width: '100%',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.4,
                shadowRadius: 6,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    examplesTitle: {
        color: '#FFD700',
        fontSize: 18,
        fontWeight: '900',
        marginBottom: 16,
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 3,
    },
    exampleText: {
        color: '#c9d1c9',
        fontSize: 15,
        marginBottom: 10,
        fontWeight: '600',
        lineHeight: 22,
        letterSpacing: 0.2,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        borderTopWidth: 2,
        borderTopColor: 'rgba(45, 122, 45, 0.6)',
        gap: 12,
    },
    input: {
        flex: 1,
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        color: '#FFD700',
        fontSize: 15,
        maxHeight: 100,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
        fontWeight: '600',
    },
    sendButton: {
        backgroundColor: '#c41e3a',
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#c41e3a',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.6,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    mediaScrollView: {
        marginTop: 16,
    },
    mediaScrollContent: {
        paddingRight: 16,
        gap: 12,
    },
    mediaCard: {
        width: 160,
        marginRight: 16,
        backgroundColor: 'rgba(45, 122, 45, 0.4)',
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    mediaThumbnail: {
        width: '100%',
        height: 220,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    mediaTitleContainer: {
        padding: 12,
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        borderTopWidth: 2,
        borderTopColor: 'rgba(45, 122, 45, 0.6)',
    },
    mediaTitle: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '800',
        marginBottom: 6,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 3,
        letterSpacing: 0.3,
    },
    mediaInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    mediaYear: {
        color: '#c9d1c9',
        fontSize: 12,
        fontWeight: '700',
    },
});
