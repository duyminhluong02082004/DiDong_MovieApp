import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, FlatList, Image, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLanguageStore } from '../../store/useLanguageStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { translations } from '../../utils/translations';

interface NotificationModalProps {
    visible: boolean;
    onClose: () => void;
}

const { width } = Dimensions.get('window');

const NotificationModal: React.FC<NotificationModalProps> = ({ visible, onClose }) => {
    const { notifications, removeNotification } = useNotificationStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const router = useRouter();

    const handleMediaPress = (mediaId: string) => {
        onClose();
        router.push(`/upcoming/${mediaId}`);
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (language === 'vi') {
            if (diffDays === 0) return 'Hôm nay';
            if (diffDays === 1) return 'Hôm qua';
            if (diffDays > 1 && diffDays < 7) return `${diffDays} ngày trước`;
            if (diffDays >= 7) {
                const weeks = Math.floor(diffDays / 7);
                if (weeks === 1) return '1 tuần trước';
                if (weeks < 4) return `${weeks} tuần trước`;
            }
            return date.toLocaleDateString('vi-VN');
        } else {
            if (diffDays === 0) return 'Today';
            if (diffDays === 1) return 'Yesterday';
            if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
            if (diffDays >= 7) {
                const weeks = Math.floor(diffDays / 7);
                if (weeks === 1) return '1 week ago';
                if (weeks < 4) return `${weeks} weeks ago`;
            }
            return date.toLocaleDateString('en-US');
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <MaterialCommunityIcons name="bell-ring" size={28} color="#FFD700" />
                            <Text style={styles.headerTitle}>{t.movieNotifications}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Decorative snowflakes */}
                    <View style={styles.decorativeTop}>
                        <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" style={{ opacity: 0.6 }} />
                        <MaterialCommunityIcons
                            name="snowflake"
                            size={16}
                            color="#B0E0E6"
                            style={{ opacity: 0.4, marginLeft: 10 }}
                        />
                        <MaterialCommunityIcons
                            name="snowflake"
                            size={18}
                            color="#87CEEB"
                            style={{ opacity: 0.5, marginLeft: 10 }}
                        />
                    </View>

                    {/* Content */}
                    {notifications.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <MaterialCommunityIcons name="bell-off-outline" size={80} color="#555" />
                            <Text style={styles.emptyText}>{t.noNotifications}</Text>
                            <Text style={styles.emptySubtext}>{t.noNotificationsDesc}</Text>
                            <View style={styles.winterDecoration}>
                                <MaterialCommunityIcons
                                    name="snowflake"
                                    size={24}
                                    color="#87CEEB"
                                    style={{ opacity: 0.3 }}
                                />
                            </View>
                        </View>
                    ) : (
                        <FlatList
                            data={notifications}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.listContent}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.notificationItem}
                                    onPress={() => handleMediaPress(item.id)}
                                    activeOpacity={0.8}
                                >
                                    <Image source={{ uri: item.posterUrl }} style={styles.poster} resizeMode="cover" />
                                    <View style={styles.itemContent}>
                                        <View style={styles.itemTextContainer}>
                                            <Text style={styles.itemTitle} numberOfLines={2}>
                                                {item.title}
                                            </Text>
                                            <Text style={styles.itemDate}>
                                                {t.added}: {formatDate(item.addedAt)}
                                            </Text>
                                            {item.releaseDate && (
                                                <Text style={styles.itemRelease}>
                                                    <MaterialCommunityIcons name="calendar" size={14} color="#FFD700" />{' '}
                                                    {item.releaseDate}
                                                </Text>
                                            )}
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => removeNotification(item.id)}
                                            style={styles.removeButton}
                                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        >
                                            <Ionicons name="close-circle" size={28} color="#ff4444" />
                                        </TouchableOpacity>
                                    </View>

                                    {/* Winter effect on items */}
                                    <View style={styles.itemSnowflake}>
                                        <MaterialCommunityIcons
                                            name="snowflake"
                                            size={12}
                                            color="#87CEEB"
                                            style={{ opacity: 0.2 }}
                                        />
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1a1a2e',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: '85%',
        ...Platform.select({
            ios: {
                shadowColor: '#87CEEB',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 25,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(135, 206, 235, 0.2)',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginLeft: 12,
    },
    closeButton: {
        padding: 5,
    },
    decorativeTop: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '600',
        marginTop: 20,
        marginBottom: 10,
    },
    emptySubtext: {
        color: '#aaa',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    winterDecoration: {
        marginTop: 30,
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    notificationItem: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 15,
        marginVertical: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(135, 206, 235, 0.15)',
        position: 'relative',
        overflow: 'hidden',
    },
    poster: {
        width: 80,
        height: 120,
        borderRadius: 10,
        backgroundColor: '#333',
    },
    itemContent: {
        flex: 1,
        marginLeft: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    itemTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    itemTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 6,
    },
    itemDate: {
        color: '#aaa',
        fontSize: 12,
        marginBottom: 4,
    },
    itemRelease: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '500',
        marginTop: 4,
    },
    removeButton: {
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    itemSnowflake: {
        position: 'absolute',
        top: 5,
        right: 5,
    },
});

export default NotificationModal;
