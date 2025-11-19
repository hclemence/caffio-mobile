// CafeListDrawer.tsx
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Cafe } from "@/types/types";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, StyleSheet, TouchableOpacity, View } from "react-native";
import CafeCard from "./CafeCard";
import { Text } from "./Text";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const DRAWER_PEEK_HEIGHT = 132; // Height when collapsed
const DRAWER_MAX_HEIGHT = SCREEN_HEIGHT * 0.7; // 70% of screen when expanded

type Props = {
  cafes: Cafe[];
  currentLat?: number;
  currentLng?: number;
};

type EnrichedCafe = {
  cafe: Cafe;
  distanceMeters?: number;
};

const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

const CafeListDrawer = ({ cafes, currentLat, currentLng }: Props) => {
  const [enrichedCafes, setEnrichedCafes] = useState<EnrichedCafe[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => {
    const collapsedPct = `${Math.round((DRAWER_PEEK_HEIGHT / SCREEN_HEIGHT) * 100)}%`;
    const expandedPct = `${Math.round((DRAWER_MAX_HEIGHT / SCREEN_HEIGHT) * 100)}%`;
    return [collapsedPct, expandedPct];
  }, []);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const hasLocation =
    typeof currentLat === "number" &&
    typeof currentLng === "number" &&
    !(currentLat === 0 && currentLng === 0);

  // Fetch distances from Mapbox Matrix API
  useEffect(() => {
    if (!hasLocation || !cafes.length) {
      setEnrichedCafes(cafes.map((cafe) => ({ cafe })));
      return;
    }

    const controller = new AbortController();
    const MAX_DESTINATIONS = 24;

    (async () => {
      try {
        const cafesList = cafes.slice(0, MAX_DESTINATIONS);
        if (cafesList.length === 0) return;

        const token =
          "pk.eyJ1IjoiaGNsZW1lbmNlIiwiYSI6ImNtZjJsMzRxMDFmYXEybXIxaGFxZ3g4OGUifQ.NJEpxsJP_PoQd-vrej9Ugg";

        const coords = [
          `${currentLng},${currentLat}`,
          ...cafesList.map((c) => `${c.longitude},${c.latitude}`),
        ].join(";");

        const url = `https://api.mapbox.com/directions-matrix/v1/mapbox/walking/${coords}?access_token=${token}&annotations=duration,distance`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error("Matrix API error");

        const data = await res.json();
        const distancesMatrix: (number | null)[][] = data?.distances ?? [];
        const firstRow: (number | null)[] = distancesMatrix[0] ?? [];

        const apiDistances: Record<string, number | undefined> = {};
        cafesList.forEach((cafe, idx) => {
          const maybeIndex =
            firstRow.length === cafesList.length + 1 ? idx + 1 : idx;
          const d = firstRow[maybeIndex];
          apiDistances[cafe.uuid] =
            typeof d === "number" && d !== null ? d : undefined;
        });

        const enriched = cafes.map((cafe) => ({
          cafe,
          distanceMeters: apiDistances[cafe.uuid],
        }));

        enriched.sort(
          (a, b) =>
            (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity)
        );

        setEnrichedCafes(enriched);
      } catch (err) {
        console.error("Matrix API failed:", err);
        setEnrichedCafes(cafes.map((cafe) => ({ cafe })));
      }
    })();

    return () => controller.abort();
  }, [hasLocation, currentLat, currentLng, cafes]);

  const onSheetChange = useCallback((index: number) => {
    setIsExpanded(index >= 1);
  }, []);
  const toggleDrawer = useCallback(() => {
    if (!sheetRef.current) return;
    sheetRef.current.snapToIndex(isExpanded ? 0 : 1);
  }, [isExpanded]);

  const renderCafeItem = ({ item }: { item: EnrichedCafe }) => {
    const { cafe, distanceMeters } = item;
    return (
      <CafeCard
        title={cafe.name}
        heroImageUrl={cafe.hero_image_url || undefined}
        distance={
          distanceMeters !== undefined ? formatDistance(distanceMeters) : undefined
        }
        onPress={() => {
          console.log("Cafe pressed:", cafe.name);
        }}
      />
    );
  };

  const listData = cafes && cafes.length > 0 ? enrichedCafes : [];
  return (
    <BottomSheet
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      onChange={onSheetChange}
      backgroundStyle={{ backgroundColor: colors.background }}
      handleIndicatorStyle={{ backgroundColor: '#CCC' }}
    >
      <TouchableOpacity onPress={toggleDrawer} activeOpacity={0.9}>
          <Text style={[styles.listTitle, { color: colors.text }]}>Cafes</Text>
      </TouchableOpacity>
      <BottomSheetFlatList
        data={listData}
        renderItem={({ item }: { item: EnrichedCafe }) => renderCafeItem({ item })}
        keyExtractor={(item: EnrichedCafe, index: number) => item.cafe.uuid || `cafe-${index}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      />
      {(!cafes || cafes.length === 0) && (
        <View style={styles.content}>
          <Text style={[styles.noCafesText, { color: colors.icon }]}>No cafes found</Text>
        </View>
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  drawer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: SCREEN_HEIGHT,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  listTitle: {
    width: "100%",
    paddingHorizontal: 20,
    marginBottom: 12,
    textAlign: "left",
    fontSize: 20,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  noCafesText: {
    fontSize: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
});

export default CafeListDrawer;
