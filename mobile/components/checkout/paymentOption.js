import { View, Text, Pressable } from "react-native";
import { MAINS } from "@/constant/main";

export default function PaymentOption({ method, selected, note, onPress }) {
    return (
        <Pressable style={[MAINS.payRow, selected && MAINS.payRowOn]} onPress={onPress}>
            <View style={[MAINS.radio, selected && MAINS.radioOn]}>
                {selected && <View style={MAINS.radioDot} />}
            </View>
            <View style={MAINS.field}>
                <Text style={MAINS.h5}>{method.label}</Text>
                {!!note && <Text style={MAINS.h6}>{note}</Text>}
            </View>
        </Pressable>
    );
}