import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from './Text';

interface CafeCardProps {
  title: string;
  heroImageUrl?: string;
  distance?: string;
  onPress?: () => void;
}

export function CafeCard({
  title,
  heroImageUrl,
  distance,
  onPress,
}: CafeCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.background, borderColor: colors.text }]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        {heroImageUrl ? (
          <Image
            source={{ uri: heroImageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {title}
        </Text>
        {/* Distance Badge */}
        {distance && (
          <View style={styles.distanceBadge}>
            <Text style={[styles.distanceText, { color: colors.text }]}>{distance}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 144,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#999",
    fontSize: 14,
  },
  distanceBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(240, 240, 240, 0.95)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backdropFilter: "blur(4px)",
  },
  distanceText: {
    fontSize: 12,
    fontWeight: "500",
    // color handled dynamically
  },
  content: {
    padding: 12,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    // color handled dynamically
  },
});

export default CafeCard;
