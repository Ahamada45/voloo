import { Text, View } from "react-native";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import { Search, Funnel } from "lucide-react-native";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import Button from "@/components/ui/button";

export default function Category() {
    const openSearch = useOpenSearch();

    return (
        <View style={MAINS.container}>
            <Header
                title="Catégories"
                iconRight={[
                    { icon: Search, onPress: openSearch },
                    { icon: Funnel, onPress: () => { } }
                ]}
            />
            <Button title="Découvrir les produits" />
        </View>
    );
}