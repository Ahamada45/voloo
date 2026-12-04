import { FlatList, View } from "react-native";
import { useRouter } from "expo-router";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import { Search, EllipsisVertical, HeartIcon } from "lucide-react-native";
import ProductCard from "@/components/product/productcard";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { useFavorites } from "@/context/favoritesContext";
import EmptyState from "@/components/ui/emptyState";
import { fetchProductsByIds } from "@/services/products";
import { useEffect, useState } from "react";

export default function Heart() {
  const router = useRouter();
  const openSearch = useOpenSearch();
  const { ids, isFavorite, toggle } = useFavorites();
  const [products, setProducts] = useState([]);
  const key = ids.join(",");

  useEffect(() => {
    let alive = true;
    fetchProductsByIds(ids)
      .then((list) => alive && setProducts(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  const shown = products.filter((p) => ids.includes(p.id));

  return (
    <View style={MAINS.container}>
      <Header
        title="Favoris"
        iconRight={[
          { icon: Search, onPress: openSearch },
          { icon: EllipsisVertical, onPress: () => {} },
        ]}
      />
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={MAINS.productRow}
        contentContainerStyle={[
          MAINS.productList,
          products.length === 0 && { flexGrow: 1 },
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggle}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={HeartIcon}
            title="Aucun favori pour le moment"
            text="Appuie sur le cœur d'un produit pour le retrouver ici."
            actionLabel="Découvrir les produits"
            onAction={() => router.replace("/")}
          />
        }
      />
    </View>
  );
}
