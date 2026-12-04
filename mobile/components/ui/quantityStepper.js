import { View, Text, Pressable } from "react-native";
import { Minus, Plus, Trash2 } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";

export default function QuantityStepper({
    value,
    onChange,
    min = 1,
    max = Infinity,
    allowRemove = false,
    fill = false,
    style,
    btnStyle,
    iconSize = 20,
    styleQte,
    colorIcon = COLORS.white
}) {
    const atMin = value <= min;
    const atMax = value >= max;
    const showTrash = allowRemove && atMin;
    const minusBlocked = atMin && !allowRemove;

    return (
        <View style={[fill ? MAINS.cartStepper : MAINS.qtyBox, style]}>
            <Pressable
                style={[
                    MAINS.qtyBtn,
                    btnStyle,
                    minusBlocked && MAINS.qtyBtnDisabled
                ]}
                disabled={minusBlocked}
                hitSlop={6}
                onPress={() => onChange(showTrash ? 0 : value - 1)}
            >
                {showTrash
                    ? <Trash2 size={iconSize} color={colorIcon} />
                    : <Minus size={iconSize} color={colorIcon} />}
            </Pressable>

            <Text style={[MAINS.h1, styleQte]}>{value}</Text>

            <Pressable
                style={[
                    MAINS.qtyBtn,
                    btnStyle,
                    atMax && MAINS.qtyBtnDisabled
                ]}
                disabled={atMax}
                hitSlop={6}
                onPress={() => onChange(value + 1)}
            >
                <Plus size={iconSize} color={colorIcon} />
            </Pressable>
        </View>
    );
}