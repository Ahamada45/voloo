import { KeyboardAvoidingView, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AuthScreen({ children }) {
    const insets = useSafeAreaInsets();
    return (
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#fff" }} behavior="padding">
            <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 24 }}
            >
                {children}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}