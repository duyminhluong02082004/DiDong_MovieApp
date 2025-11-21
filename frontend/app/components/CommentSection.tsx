import * as mediaCommentAPI from '@/api/mediaComment.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import CommentItem from './CommentItem';

interface CommentSectionProps {
    mediaId: string;
}

export default function CommentSection({ mediaId }: CommentSectionProps) {
    const { language } = useLanguageStore();
    const { user, token } = useAuthStore();
    const t = translations[language];

    const [comments, setComments] = useState<mediaCommentAPI.MediaComment[]>([]);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [posting, setPosting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [mediaId, user]); // Refetch khi user hoặc mediaId thay đổi

    const fetchComments = async () => {
        try {
            setLoading(true);
            const response = await mediaCommentAPI.getCommentsByMedia(mediaId, token || undefined);
            // response.data là object { message, data: [...] }
            const commentsList = Array.isArray(response.data) ? response.data : response.data?.data || [];
            setComments(commentsList);
        } catch (error) {
            console.error('Error fetching comments:', error);
            setComments([]);
        } finally {
            setLoading(false);
        }
    };

    const handlePostComment = async () => {
        if (!user || !token) {
            Alert.alert(t.loginToComment);
            return;
        }

        if (!commentText.trim()) {
            return;
        }

        try {
            setPosting(true);
            const response = await mediaCommentAPI.createComment({ mediaId, content: commentText.trim() }, token);
            // response.data là object { message, data: comment }
            const newComment = response.data?.data || response.data;
            setComments((prevComments) => [newComment, ...prevComments]);
            setCommentText('');
        } catch (error) {
            console.error('Error posting comment:', error);
            Alert.alert('Error', 'Failed to post comment');
        } finally {
            setPosting(false);
        }
    };

    const handleDeleteComment = async (commentId: string) => {
        if (!token) return;

        try {
            await mediaCommentAPI.deleteComment(commentId, token);
            setComments((prevComments) => prevComments.filter((c) => c._id !== commentId));
            Alert.alert(t.commentDeleted);
        } catch (error) {
            console.error('Error deleting comment:', error);
            Alert.alert('Error', 'Failed to delete comment');
        }
    };

    const handleToggleLike = async (commentId: string) => {
        if (!token) return;

        try {
            const response = await mediaCommentAPI.toggleCommentLike(commentId, token);
            const updatedComment = response.data?.data || response.data;

            setComments((prevComments) =>
                prevComments.map((c) => (c._id === commentId ? { ...c, likes: updatedComment.likes } : c)),
            );
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.titleContainer}>
                <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                <Text style={styles.title}>
                    {t.comments} ({comments.length})
                </Text>
                <MaterialCommunityIcons name="star" size={18} color="#FFD700" />
            </View>

            {/* Comment Input */}
            <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder={t.writeComment}
                        placeholderTextColor="#666"
                        value={commentText}
                        onChangeText={setCommentText}
                        multiline
                        maxLength={1000}
                        editable={!!user}
                    />
                    <Pressable
                        onPress={handlePostComment}
                        disabled={!commentText.trim() || posting}
                        style={[styles.postButton, (!commentText.trim() || posting) && styles.postButtonDisabled]}
                    >
                        {posting ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.postButtonText}>{t.postComment}</Text>
                        )}
                    </Pressable>
                </View>
                {!user && <Text style={styles.loginPrompt}>{t.loginToComment}</Text>}
            </View>

            {/* Comments List */}
            {loading ? (
                <ActivityIndicator size="large" color="#E50914" style={styles.loader} />
            ) : comments.length === 0 ? (
                <Text style={styles.noComments}>{t.noComments}</Text>
            ) : (
                <FlatList
                    data={comments}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <CommentItem comment={item} onDelete={handleDeleteComment} onToggleLike={handleToggleLike} />
                    )}
                    scrollEnabled={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
        marginBottom: 40,
        paddingHorizontal: 16,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },
    title: {
        color: '#FFD700',
        fontSize: 20,
        fontWeight: '800',
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputWrapper: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'flex-start',
    },
    input: {
        flex: 1,
        backgroundColor: 'rgba(20, 50, 30, 0.4)',
        borderRadius: 10,
        padding: 12,
        color: '#e5e5e5',
        fontSize: 14,
        minHeight: 44,
        maxHeight: 100,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
    },
    postButton: {
        backgroundColor: '#2d7a2d',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 20,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 44,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.5)',
    },
    postButtonDisabled: {
        backgroundColor: '#555',
        borderColor: '#666',
    },
    postButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    loginPrompt: {
        color: '#999',
        fontSize: 12,
        marginTop: 8,
    },
    loader: {
        marginTop: 20,
    },
    noComments: {
        color: '#999',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 20,
        fontStyle: 'italic',
    },
});
