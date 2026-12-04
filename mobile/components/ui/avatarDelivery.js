import React from "react";
import { View, Text, Pressable } from "react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function AvatarDelivery({
  small,
  label,
  phone,
  onPress,
  icon: Icon = null,
  actions = [],
  style,
  action,
  adress,
  city,
}) {
  const items =
    actions.length > 0
      ? actions
      : action && Icon
        ? [{ key: "default", icon: Icon, onPress }]
        : [];

  return (
    <View style={{ gap: 10, top: 6 }}>
      <View style={MAINS.row}>
        <View style={MAINS.addrHead}>
          <View style={MAINS.menuIcon}>
            <Text style={MAINS.h1}>{small}</Text>
          </View>
          <View>
            <Text style={MAINS.h5}>{label}</Text>
            {!!phone && <Text style={MAINS.span}>{phone}</Text>}
          </View>
        </View>

        {items.length > 0 && (
          <View style={MAINS.addrHead}>
            {items.map((item, idx) => {
              const ActionIcon = item.icon;
              if (!ActionIcon) return null;
              return (
                <Pressable
                  key={item.key ?? idx}
                  onPress={item.onPress}
                  style={MAINS.menuIcon}
                >
                  <ActionIcon
                    size={20}
                    color={COLORS.secondary}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {(adress || city) && (
        <View style={MAINS.coAddrBox}>
          {!!adress && <Text style={MAINS.h6}>{adress}</Text>}
          {!!city && <Text style={MAINS.h6}>{city}</Text>}
        </View>
      )}
    </View>
  );
}