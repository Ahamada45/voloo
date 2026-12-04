import { View, Text, Pressable } from "react-native";
import { Check } from "lucide-react-native";
import { MAINS } from "@/constant/main";

export default function Checkbox({ checked, onChange, children, error }) {
    return (
        <View>
            <Pressable style={MAINS.dialogHead} onPress={() => onChange(!checked)}>
                <View style={[MAINS.checkBox, checked && MAINS.checkBoxOn]}>
                    {checked && <Check size={14} color="#fff" strokeWidth={3} />}
                </View>
                <Text style={MAINS.checkText}>{children}</Text>
            </Pressable>
            {!!error && <Text style={MAINS.formError}>{error}</Text>}
        </View>
    );
}