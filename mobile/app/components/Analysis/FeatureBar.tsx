// mobile/app/components/Analysis/FeatureBar.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';

interface FeatureBarProps {
    name: string;
    value: number; // 0 or 1
    color: string;
}

export const FeatureBar: React.FC<FeatureBarProps> = ({ name, value, color }) => {
    const isPresent = value === 1;
    
    return (
        <View style={styles.container}>
            <View style={styles.labelContainer}>
                <Text style={styles.name}>{name}</Text>
                <Text style={[
                    styles.status,
                    isPresent ? styles.present : styles.absent
                ]}>
                    {isPresent ? '✅ Present' : '❌ Not Present'}
                </Text>
            </View>
            <View style={styles.bar}>
                <View
                    style={[
                        styles.fill,
                        { 
                            width: isPresent ? '100%' : '0%', 
                            backgroundColor: isPresent ? color : Colors.border,
                        },
                    ]}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 6,
    },
    labelContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },
    name: {
        fontSize: 11,
        color: Colors.textSecondary,
    },
    status: {
        fontSize: 11,
        fontWeight: '500',
    },
    present: {
        color: Colors.success,
    },
    absent: {
        color: Colors.textSecondary,
    },
    bar: {
        height: 4,
        backgroundColor: Colors.border,
        borderRadius: 2,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: 2,
    },
});