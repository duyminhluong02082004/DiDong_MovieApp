import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Pressable,
    FlatList,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { useAuthStore } from '@/store/useAuthStore';
import CommentItem from './CommentItem';
import * as mediaCommentAPI from '@/api/mediaComment.api';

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
            const commentsList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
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
            const response = await mediaCommentAPI.createComment(
                { mediaId, content: commentText.trim() },
                token,
            );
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
                prevComments.map((c) =>
                    c._id === commentId ? { ...c, likes: updatedComment.likes } : c
                )
            );
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                {t.comments} ({comments.length})
            </Text>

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
                        style={[
                            styles.postButton,
                            (!commentText.trim() || posting) && styles.postButtonDisabled,
                        ]}
                    >
                        {posting ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.postButtonText}>{t.postComment}</Text>
                        )}
                    </Pressable>
                </View>
                {!user && (
                    <Text style={styles.loginPrompt}>{t.loginToComment}</Text>
                )}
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
                        <CommentItem
                            comment={item}
                            onDelete={handleDeleteComment}
                            onToggleLike={handleToggleLike}
                        />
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
        paddingHorizontal: 16,
    },
    title: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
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
        backgroundColor: '#1a1a1a',
        borderRadius: 10,
        padding: 12,
        color: '#fff',
        fontSize: 14,
        minHeight: 44,
        maxHeight: 100,
        borderWidth: 1,
        borderColor: '#333',
    },
    postButton: {
        backgroundColor: '#E50914',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 20,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 44,
    },
    postButtonDisabled: {
        backgroundColor: '#555',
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
