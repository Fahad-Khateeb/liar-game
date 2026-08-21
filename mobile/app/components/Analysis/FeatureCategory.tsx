// mobile/app/components/Analysis/FeatureCategory.tsx
import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { FeatureBar } from './FeatureBar';
import { Colors } from '../../styles/colors';

interface FeatureCategoryProps {
    category: string;
    features: { name: string; value: number }[];
    color: string;
    defaultExpanded?: boolean;
}

export const FeatureCategory: React.FC<FeatureCategoryProps> = ({
    category,
    features,
    color,
    defaultExpanded = false,
}) => {
    const [expanded, setExpanded] = useState(defaultExpanded);
    const presentCount = features.filter(f => f.value === 1).length;
    const total = features.length;
    const percentage = Math.round((presentCount / total) * 100);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[styles.header, { borderLeftColor: color }]}
                onPress={() => setExpanded(!expanded)}
            >
                <View style={styles.headerLeft}>
                    <Text style={[styles.dot, { color }]}>●</Text>
                    <Text style={styles.title}>{category}</Text>
                </View>
                <View style={styles.headerRight}>
                    <Text style={styles.avg}>
                        {presentCount}/{total} ({percentage}%)
                    </Text>
                    <Text style={styles.expand}>{expanded ? '▼' : '▶'}</Text>
                </View>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.content}>
                    {features.map(({ name, value }) => (
                        <FeatureBar key={name} name={name} value={value} color={color} />
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderLeftWidth: 4,
        backgroundColor: Colors.surface + '80',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        fontSize: 10,
        marginRight: 8,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avg: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginRight: 8,
    },
    expand: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    content: {
        padding: 12,
        paddingTop: 4,
        backgroundColor: Colors.background,
    },
});