import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MediaComment } from '@/api/mediaComment.api';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { useAuthStore } from '@/store/useAuthStore';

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
        Alert.alert(
            t.deleteComment,
            'Are you sure you want to delete this comment?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: t.deleteComment,
                    style: 'destructive',
                    onPress: () => onDelete(comment._id),
                },
            ],
        );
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
                    <Text style={[styles.likeCount, isLiked && styles.likedText]}>
                        {comment.likes.length}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1a1a1a',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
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
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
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
        backgroundColor: '#2a2a2a',
    },
    likeCount: {
        color: '#999',
        fontSize: 13,
    },
    likedText: {
        color: '#E50914',
    },
});
