import { MediaComment } from '@/api/mediaComment.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

interface CommentItemProps {
    comment: MediaComment;
    onDelete: (commentId: string) => void;
    onToggleLike: (commentId: string) => void;
}

export default function CommentItem({ comment, onDelete, onToggleLike }: CommentItemProps) {
    const { language } = useLanguageStore();
    const { user } = useAuthStore();
    const t = translations[language];

    const isOwner = user?.id === comment.user._id;
    const isLiked = user ? comment.likes.includes(user.id) : false;

    const handleDelete = () => {
        Alert.alert(t.deleteComment, 'Are you sure you want to delete this comment?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: t.deleteComment,
                style: 'destructive',
                onPress: () => onDelete(comment._id),
            },
        ]);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Ionicons name="person-circle" size={32} color="#666" />
                    </View>
                    <View>
                        <Text style={styles.username}>{comment.user.username}</Text>
                        <Text style={styles.timestamp}>{formatDate(comment.createdAt)}</Text>
                    </View>
                </View>
                {isOwner && (
                    <Pressable onPress={handleDelete} style={styles.deleteButton}>
                        <Ionicons name="trash-outline" size={20} color="#E50914" />
                    </Pressable>
                )}
            </View>

            <Text style={styles.content}>{comment.content}</Text>

            <View style={styles.footer}>
                <Pressable
                    onPress={() => {
                        if (!user) {
                            Alert.alert(t.loginToLike);
                            return;
                        }
                        onToggleLike(comment._id);
                    }}
                    style={styles.likeButton}
                >
                    <Ionicons
                        name={isLiked ? 'heart' : 'heart-outline'}
                        size={20}
                        color={isLiked ? '#E50914' : '#999'}
                    />
                    <Text style={[styles.likeCount, isLiked && styles.likedText]}>{comment.likes.length}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(20, 50, 30, 0.4)',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.3)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        overflow: 'hidden',
    },
    username: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '700',
    },
    timestamp: {
        color: '#999',
        fontSize: 12,
    },
    deleteButton: {
        padding: 5,
    },
    content: {
        color: '#e5e5e5',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    likeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 15,
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        borderWidth: 1,
        borderColor: 'rgba(45, 122, 45, 0.5)',
    },
    likeCount: {
        color: '#2d7a2d',
        fontSize: 13,
        fontWeight: '700',
    },
    likedText: {
        color: '#c41e3a',
    },
});
