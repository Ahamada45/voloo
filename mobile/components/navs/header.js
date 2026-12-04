import { Text, View, Pressable, Image } from "react-native";
import { MAINS } from "@/constant/main";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronDown, MapPin, Search, UserRound, ChevronLeft } from 'lucide-react-native';
import { useBadgeCounts, formatBadge } from "@/hooks/useBadgeCounts";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { useHandleBack } from "@/hooks/useHandleBack";
import LOGO from "@/assets/images/logo.png";
import { COLORS } from "@/constant/theme";

export default function Header({
    showBack = false,
    isLogo = false,
    title = "",
    iconRight = [],
    avatar = null,
    maps = false,
    search = false,
    small = ""
}) {

    const insets = useSafeAreaInsets();
    const counts = useBadgeCounts();
    const openSearch = useOpenSearch();
    const HandleBack = useHandleBack();

    return (
        <View style={[MAINS.header, { paddingTop: insets.top + 8 }]}>
            <View>
                <View style={MAINS.row}>
                    {/* LEFT ICONS */}
                    <View style={MAINS.group}>
                        {showBack && (
                            <Pressable
                                style={MAINS.cercle}
                                onPress={HandleBack}
                            >
                                <ChevronLeft size={22} style={MAINS.icon} />
                            </Pressable>
                        )}
                        {!!title && (
                            <View>
                                <Text style={MAINS.title}>{title}</Text>
                                {!!small && (
                                    <Text style={MAINS.span}>{small}</Text>
                                )}
                            </View>
                        )}
                        {isLogo && (
                            <Image source={LOGO} style={MAINS.logo} />
                        )}
                    </View>

                    {/* RIGHT*/}
                    <View style={MAINS.group}>
                        {iconRight.map(({ icon: Icon, onPress, badge, badgeKey }, index) => {
                            const badgeValue = formatBadge(badgeKey ? counts[badgeKey] : badge);
                            return (
                                <Pressable key={index} style={MAINS.cercle} onPress={onPress}>
                                    <Icon size={22} style={MAINS.icon} />
                                    {!!badgeValue && (
                                        <View style={MAINS.badge}>
                                            <Text style={MAINS.badgeText}>{badgeValue}</Text>
                                        </View>
                                    )}
                                </Pressable>
                            );
                        })}

                        {/* AVATAR */}
                        {!!avatar && (
                            <View style={MAINS.cercle}>
                                {typeof avatar === "string" ? (
                                    <Image source={{ uri: avatar }} style={MAINS.avatar} />
                                ) : (
                                    <UserRound size={22} style={MAINS.icon} />
                                )}
                            </View>
                        )}
                    </View>
                </View>

                {/* MAPS */}
                {!!maps && (
                    <View style={MAINS.maps}>
                        <MapPin size={18} style={MAINS.icon} />
                        <Text style={MAINS.small}>Casablanca, Maroc</Text>
                        <ChevronDown size={18} style={MAINS.icon} />
                    </View>
                )}

                {/* SEARCH */}
                {search && (
                    <Pressable style={MAINS.search} onPress={openSearch}>
                        <Search size={20} color={COLORS.secondary} />
                        <Text style={MAINS.searchText}>
                            Recherche sur voloo
                        </Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}