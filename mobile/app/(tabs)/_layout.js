import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TABS } from "@/constant/tabs";
import { COLORS } from "@/constant/theme";
import { useBadgeCounts, formatBadge } from "@/hooks/useBadgeCounts";
import { Pressable } from "react-native";

export default function TabsLayout() {
    const counts = useBadgeCounts();
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarHideOnKeyboard: true,
                tabBarActiveTintColor: COLORS.orange,
                tabBarInactiveTintColor: COLORS.inactive,
                tabBarStyle: {
                    backgroundColor: COLORS.white,
                    borderTopWidth: 1,
                    borderTopColor: COLORS.border,
                    height: 60 + insets.bottom,
                    paddingTop: 6,
                    paddingBottom: insets.bottom + 4,
                    elevation: 0,
                },
                tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
                tabBarBadgeStyle: {
                    backgroundColor: COLORS.badge,
                    color: COLORS.white,
                    fontSize: 11,
                    fontWeight: '700',
                },

                tabBarButton: (props) => (
                    <Pressable
                        {...props}
                        android_ripple={{ color: 'transparent' }}
                    />)
            }}
        >
            {TABS.map(({ name, label, icon: Icon, badgeKey }) => (
                <Tabs.Screen
                    key={name}
                    name={name}
                    options={{
                        title: label,
                        tabBarBadge: badgeKey ? formatBadge(counts[badgeKey]) : undefined,
                        tabBarIcon: ({ color, size, focused }) => (
                            <Icon color={color} size={size} strokeWidth={focused ? 2.5 : 2} />
                        ),
                    }}
                />
            ))}
        </Tabs>
    );
}