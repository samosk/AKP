import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Colors, Spacing } from "@/constants/theme";

type FloorRoom = {
  id: string;
  room_name: string;
  productCount?: number;
  size_m2?: number | null;
};

export type FloorDropdownData = {
  id: string;
  floor_number: number;
  is_basement: boolean;
  rooms: readonly FloorRoom[];
};

type RoomSelection = {
  renderRoom?: (room: FloorRoom, checked: boolean) => ReactNode;
  selectedRoomIds: ReadonlySet<string>;
  onToggleRoom: (roomId: string) => void;
  initiallyExpanded?: boolean;
};

const collapsedHeaderHeight = 58;
const expandedHeaderHeight = 68;

export function FloorDropdown({
  floor,
  selection,
}: {
  floor: FloorDropdownData;
  selection?: RoomSelection;
}) {
  const [expanded, setExpanded] = useState(selection?.initiallyExpanded ?? false);
  const title = floor.is_basement ? "Källare" : `Våning ${floor.floor_number}`;
  const selectedRoomCount = selection
    ? floor.rooms.filter((room) => selection.selectedRoomIds.has(room.id)).length
    : 0;
  const selectedRoomLabel = selectedRoomCount === 1 ? "1 rum valt" : `${selectedRoomCount} rum valda`;
  const roomsHeight = useSharedValue(0);
  const expansion = useDerivedValue(() =>
    withTiming(expanded ? 1 : 0, {
      duration: 260,
      easing: Easing.inOut(Easing.cubic),
    }),
  );
  const headerStyle = useAnimatedStyle(() => ({
    minHeight:
      collapsedHeaderHeight +
      (expandedHeaderHeight - collapsedHeaderHeight) * expansion.get(),
  }));
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${90 * expansion.get()}deg` }],
  }));
  const roomsStyle = useAnimatedStyle(() => ({
    height: roomsHeight.get() * expansion.get(),
  }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: expanded
          ? withSequence(
              withTiming(0.99, { duration: 60 }),
              withTiming(1.015, { duration: 125 }),
              withTiming(1, { duration: 100 }),
            )
          : withTiming(1, { duration: 100 }),
      },
    ],
  }));

  function measureRooms({ nativeEvent: { layout } }: LayoutChangeEvent) {
    roomsHeight.set(layout.height);
  }

  return (
    <Animated.View style={[styles.card, cardStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Animated.View style={[styles.row, styles.header, headerStyle]}>
          <Text style={styles.title}>
            {title}
            {selectedRoomCount > 0 && (
              <Text style={[styles.secondaryText, styles.selectedRoomCount]}>
                {` (${selectedRoomLabel})`}
              </Text>
            )}
          </Text>
          <Animated.View style={chevronStyle} aria-hidden>
            <Ionicons
              name="chevron-forward"
              color={Colors.light.titleText}
              size={24}
              accessible={false}
            />
          </Animated.View>
        </Animated.View>
      </Pressable>

      <Animated.View
        style={[styles.roomsViewport, roomsStyle]}
        pointerEvents={expanded ? "auto" : "none"}
        aria-hidden={!expanded}
        importantForAccessibility={expanded ? "auto" : "no-hide-descendants"}
      >
        <View style={styles.rooms} onLayout={measureRooms}>
          {floor.rooms.length === 0 && (
            <Text style={[styles.secondaryText, styles.empty]}>
              Inga rum på den här våningen.
            </Text>
          )}

          {floor.rooms.map((room) => {
            const checked = selection?.selectedRoomIds.has(room.id) ?? false;
            if (selection?.renderRoom) {
              return (
                <View key={room.id} style={styles.room}>
                  {selection.renderRoom(room, checked)}
                </View>
              );
            }
            const row = (
              <Pressable
                key={room.id}
                tabIndex={expanded ? 0 : -1}
                accessibilityRole={selection ? "checkbox" : undefined}
                accessibilityState={selection ? { checked } : undefined}
                onPress={selection ? () => selection.onToggleRoom(room.id) : undefined}
              >
                {({ pressed }) => (
                  <View
                    style={[styles.row, styles.room, pressed && styles.pressed]}
                  >
                    {selection && (
                      <View
                        aria-hidden
                        style={[styles.roomIndicator, checked && styles.roomIndicatorChecked]}
                      />
                    )}
                    <View style={styles.roomText}>
                      <Text style={styles.roomName}>{room.room_name}</Text>
                      {(room.productCount !== undefined || room.size_m2 != null) && (
                        <View style={styles.roomDetails}>
                          {room.productCount !== undefined && (
                            <Text style={[styles.secondaryText, styles.productCount]}>
                              {room.productCount}{" "}
                              {room.productCount === 1 ? "produkt" : "produkter"}
                            </Text>
                          )}
                          {room.size_m2 != null && (
                            <Text style={[styles.secondaryText, styles.roomArea]}>
                              {room.size_m2.toLocaleString("sv-SE")}{"\u00a0"}m²
                            </Text>
                          )}
                        </View>
                      )}
                    </View>
                    {!selection && (
                      <Ionicons
                        name="chevron-forward"
                        color={Colors.light.titleText}
                        size={24}
                        accessible={false}
                      />
                    )}
                  </View>
                )}
              </Pressable>
            );

            return selection ? row : (
              <Link
                key={room.id}
                href={{ pathname: "/viewRoomPage", params: { roomId: room.id } }}
                asChild
              >
                {row}
              </Link>
            );
          })}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 10,
    boxShadow: `0px 2px 5px ${Colors.light.text}1F`,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  header: {
    minHeight: collapsedHeaderHeight,
    paddingLeft: 20,
    paddingRight: Spacing.three,
    paddingVertical: Spacing.two,
  },
  title: {
    flex: 1,
    color: Colors.light.titleText,
    fontSize: 20,
    fontWeight: "700",
  },
  roomsViewport: {
    height: 0,
    overflow: "hidden",
  },
  rooms: {
    position: "absolute",
    top: 0,
    left: 20,
    right: Spacing.three,
    paddingBottom: 10,
  },
  room: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.backgroundSelected,
    minHeight: 76,
    paddingVertical: 9,
  },
  roomIndicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.light.textSecondary,
  },
  roomIndicatorChecked: {
    backgroundColor: Colors.light.blue,
    borderColor: Colors.light.blue,
  },
  roomText: {
    flex: 1,
    gap: Spacing.one,
  },
  roomDetails: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: Spacing.two,
  },
  productCount: {
    flexShrink: 1,
  },
  roomArea: {
    marginLeft: "auto",
    textAlign: "right",
  },
  roomName: {
    color: Colors.light.titleText,
    fontSize: 17,
    fontWeight: "700",
  },
  secondaryText: {
    color: Colors.light.textSecondary,
    fontSize: 16,
  },
  selectedRoomCount: {
    fontWeight: "400",
  },
  empty: {
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.65,
  },
});
