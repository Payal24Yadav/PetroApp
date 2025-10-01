// app/(tabs)/play.tsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Dimensions,
  Platform,
  RefreshControl,
  Share,
  Alert,
} from "react-native";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32; // item width
const P = 16;

type Feedback = {
  id: string;
  userName: string;
  comment: string;
  videoUrl: string;
  date: string;
};

export default function PlayScreen() {
  const [feedbacks, setFeedbacks] = useState<Feedback[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const videoRefs = useRef<Record<string, Video | null>>({});
  const currentPlayingRef = useRef<string | null>(null);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 70,
  }).current;

  const loadFeedbacks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data: Feedback[] = [
        {
          id: "f1",
          userName: "Alice",
          comment: "Great product — very reliable!",
          videoUrl: "https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4",
          date: "2025-09-15",
        },
        {
          id: "f2",
          userName: "Bob",
          comment: "Installation was super easy.",
          videoUrl: "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
          date: "2025-09-14",
        },
        {
          id: "f3",
          userName: "Carol",
          comment: "Customer support helped me a lot.",
          videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
          date: "2025-09-13",
        },
      ];

      const mutedInit: Record<string, boolean> = {};
      const likedInit: Record<string, boolean> = {};
      data.forEach((d) => {
        mutedInit[d.id] = true;
        likedInit[d.id] = false;
      });

      setMutedMap(mutedInit);
      setLikedMap(likedInit);
      setFeedbacks(data);
    } catch {
      setError("Unable to load feedbacks.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeedbacks();
    return () => {
      Object.values(videoRefs.current).forEach((v) => {
        v?.pauseAsync?.();
      });
    };
  }, [loadFeedbacks]);

  const pauseAllExcept = useCallback(async (exceptId?: string) => {
    const refs = videoRefs.current;
    await Promise.all(
      Object.entries(refs).map(async ([id, ref]) => {
        if (!ref) return;
        try {
          if (id !== exceptId) await ref.pauseAsync();
        } catch {}
      })
    );
  }, []);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: any[] }) => {
      if (!viewableItems || viewableItems.length === 0) return;
      const visible = viewableItems[0];
      const id: string = visible.item.id;
      if (currentPlayingRef.current === id) return;

      (async () => {
        try {
          await pauseAllExcept(id);
          const v = videoRefs.current[id];
          if (v?.playAsync) {
            await v.playAsync();
            currentPlayingRef.current = id;
          }
        } catch {}
      })();
    }
  ).current;

  const togglePlayPause = async (id: string) => {
    const v = videoRefs.current[id];
    if (!v) return;
    try {
      const status = await v.getStatusAsync();
      if (status.isLoaded) {
        if (status.isPlaying) {
          await v.pauseAsync();
          if (currentPlayingRef.current === id) currentPlayingRef.current = null;
        } else {
          await pauseAllExcept(id);
          await v.playAsync();
          currentPlayingRef.current = id;
        }
      } else {
        await v.playAsync();
        currentPlayingRef.current = id;
      }
    } catch (e) {
      console.warn("togglePlayPause error", e);
    }
  };

  const toggleMute = async (id: string) => {
    const v = videoRefs.current[id];
    setMutedMap((m) => ({ ...m, [id]: !m[id] }));
    try {
      await v?.setStatusAsync?.({ isMuted: !mutedMap[id] });
    } catch {}
  };

  const toggleLike = (id: string) => {
    setLikedMap((m) => ({ ...m, [id]: !m[id] }));
  };

  const onShare = async (item: Feedback) => {
    try {
      await Share.share({
        title: `${item.userName} — feedback`,
        message: `${item.comment}\n\nWatch: ${item.videoUrl}`,
        url: item.videoUrl,
      });
    } catch {
      Alert.alert("Share failed");
    }
  };

  const onFullscreen = async (id: string) => {
    const v = videoRefs.current[id];
    try {
      // @ts-ignore
      await v?.presentFullscreenPlayerAsync?.();
    } catch (e) {
      console.warn("Fullscreen failed", e);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFeedbacks();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#0A84FF" />
      </SafeAreaView>
    );
  }

  if (error || !feedbacks) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>{error ?? "No feedbacks found."}</Text>
        <Pressable onPress={loadFeedbacks} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>User Feedback Reel</Text>
        <Link href="/account#feedback" asChild>
          <Pressable style={styles.iconBtn}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color="#0A84FF" />
          </Pressable>
        </Link>
      </View>

      <FlatList
        data={feedbacks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 18 }} />}
        renderItem={({ item }) => (
          <FeedbackCard
            key={item.id}
            item={item}
            muted={!!mutedMap[item.id]}
            liked={!!likedMap[item.id]}
            onToggleMute={() => toggleMute(item.id)}
            onToggleLike={() => toggleLike(item.id)}
            onShare={() => onShare(item)}
            onTogglePlay={() => togglePlayPause(item.id)}
            onFullscreen={() => onFullscreen(item.id)}
            attachRef={(ref) => (videoRefs.current[item.id] = ref)}
          />
        )}
        showsVerticalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </SafeAreaView>
  );
}

function FeedbackCard({
  item,
  muted,
  liked,
  onToggleMute,
  onToggleLike,
  onShare,
  onTogglePlay,
  onFullscreen,
  attachRef,
}: {
  item: Feedback;
  muted: boolean;
  liked: boolean;
  onToggleMute: () => void;
  onToggleLike: () => void;
  onShare: () => void;
  onTogglePlay: () => void;
  onFullscreen: () => void;
  attachRef: (ref: Video | null) => void;
}) {
  const localRef = useRef<Video | null>(null);

  useEffect(() => {
    attachRef(localRef.current);
    return () => attachRef(null);
  }, [attachRef]);

  return (
    <View style={styles.card}>
      <Pressable onPress={onTogglePlay} style={styles.videoWrap}>
        <Video
          ref={localRef}
          source={{ uri: item.videoUrl }}
          style={styles.video}
          useNativeControls={false}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay={false}
          isMuted={muted}
          onError={(e: any) => console.warn("Playback error:", e)}
        />

        <View style={styles.overlayTop}>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.date}>{item.date}</Text>
          </View>
          <View style={styles.rightControls}>
            <Pressable onPress={onToggleMute} style={styles.iconBtn}>
              <Ionicons name={muted ? "volume-mute" : "volume-high"} size={20} color="#fff" />
            </Pressable>
            <Pressable onPress={onFullscreen} style={styles.iconBtn}>
              <Ionicons name="expand" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>

        <View style={styles.overlayBottom}>
          <Text style={styles.comment} numberOfLines={2}>
            {item.comment}
          </Text>
          <View style={styles.actionsRow}>
            <Pressable onPress={onToggleLike} style={styles.actionBtn}>
              <Ionicons name={liked ? "heart" : "heart-outline"} size={22} color={liked ? "#FF2D55" : "#fff"} />
              <Text style={styles.actionText}>{liked ? "Liked" : "Like"}</Text>
            </Pressable>
            <Pressable onPress={onShare} style={styles.actionBtn}>
              <Ionicons name="share-social-outline" size={20} color="#fff" />
              <Text style={styles.actionText}>Share</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push({ pathname: "/product-detail", params: { id: item.id } })}
              style={styles.actionBtn}
            >
              <Ionicons name="information-circle-outline" size={20} color="#fff" />
              <Text style={styles.actionText}>Details</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: P, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#DC2626", marginBottom: 12 },
  retryBtn: { padding: 10, backgroundColor: "#0A84FF", borderRadius: 6 },
  retryText: { color: "#FFF", fontWeight: "600" },

  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: P },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#111827" },
  iconBtn: { padding: 8 },

  list: { paddingBottom: 24 },
  card: {
    width: CARD_WIDTH,
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
    alignSelf: "center",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  videoWrap: { position: "relative", width: "100%", height: CARD_WIDTH * 0.6 },
  video: { width: "100%", height: "100%", backgroundColor: "#000" },

  overlayTop: {
    position: "absolute",
    top: 10,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userName: { color: "#fff", fontWeight: "700", fontSize: 14 },
  date: { color: "rgba(255,255,255,0.85)", fontSize: 12 },
  rightControls: { flexDirection: "row", alignItems: "center", gap: 8 },

  overlayBottom: { position: "absolute", left: 12, right: 12, bottom: 10 },
  comment: { color: "#fff", marginBottom: 8, fontWeight: "600" },
  actionsRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { color: "#fff", fontWeight: "600" },
});
