import { FlatList, ScrollView, Text, View } from "react-native";
import { MAINS } from "@/constant/main";
import Header from "@/components/navs/header";
import { Bell, PackageOpen, WifiOff } from "lucide-react-native";
import Slider from "@/components/home/slider";
import { BANNERS } from "@/constant/banners";
import Categories from "@/components/home/categories";
import { useState } from "react";
import { useFavorites } from "@/context/favoritesContext";
import ProductCard from "@/components/product/productcard";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { usePagination } from "@/hooks/usePagination";
import Loader from "@/components/ui/loader";
import { useOpenProduct } from "@/hooks/useOpenProduct";
import EmptyState from "@/components/ui/emptyState";
import { fetchProducts } from "@/services/products";
import { getErrorMessage } from "@/services/api";

const PAGE_SIZE = 8;

export default function Home() {
  const [category, setCategory] = useState(null);
  const { isFavorite, toggle } = useFavorites();

  const { items, loading, loadingMore, error, loadMore, refresh } =
    usePagination(
      (page) => fetchProducts(page, category, PAGE_SIZE),
      PAGE_SIZE,
      [category],
    );
  const refreshControl = useRefreshControl(refresh);
  const openProduct = useOpenProduct();
  const failed = !!error && items.length === 0;

  return (
    <View style={MAINS.container}>
      <Header
        isLogo
        maps
        search
        avatar
        iconRight={[{ icon: Bell, badgeKey: "notices", onPress: () => {} }]}
      />
      {failed ? (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
        >
          <EmptyState
            icon={WifiOff}
            title={
              error.status === 0
                ? "Connexion impossible"
                : "Une erreur est survenue"
            }
            text={getErrorMessage(error)}
            actionLabel="Réessayer"
            onAction={refresh}
          />
        </ScrollView>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={2}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loadingMore ? <Loader /> : null}
          columnWrapperStyle={MAINS.productRow}
          contentContainerStyle={MAINS.productList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={MAINS.homeHeader}>
              <Slider data={BANNERS} />
              <Categories onPressItem={setCategory} />
              <View style={MAINS.head}>
                <Text style={MAINS.h1}>
                  {category ? "Produit populaire" : "Pour vous"}
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <Loader size="small" />
            ) : (
              <EmptyState
                icon={PackageOpen}
                title="Aucun produit"
                text="Cette catégorie est vide pour le moment."
                style={{ flex: 0, paddingVertical: 40 }}
              />
            )
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={toggle}
              onPress={openProduct}
            />
          )}
          refreshControl={refreshControl}
        />
      )}
    </View>
  );
}
