import { Linking } from "react-native";
import { MessagesCircle, Phone } from "lucide-react-native";

export const contactActions = (phone) =>
    phone
        ? [
            { key: "call", icon: Phone, onPress: () => Linking.openURL(`tel:${phone}`) },
            { key: "sms", icon: MessagesCircle, onPress: () => Linking.openURL(`sms:${phone}`) },
        ]
        : [];