import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View, } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Ban,
  MapPin,
  PackageOpen,
  Search,
  ShieldCheck,
  Star,
  Store,
  Truck,
  WifiOff,
} from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { TYPES } from "@/constant/types";
import Header from "@/components/navs/header";
import Avatar from "@/components/ui/avatar";
import Input from "@/components/ui/input";
import Loader from "@/components/ui/loader";
import EmptyState from "@/components/ui/emptyState";
import LoadingImage from "@/components/ui/loadingImage";
import ProductCard from "@/components/product/productcard";
import { useFavorites } from "@/context/favoritesContext";
import { useDestination } from "@/hooks/useDestination";
import { useOpenProduct } from "@/hooks/useOpenProduct";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { getErrorMessage } from "@/services/api";
import { fetchShop, fetchShopProducts } from "@/services/shop";
import { formatPrix } from "@/utils/format";
import { getZone } from "@/utils/shipping";

const TABS = [
  { key: "products", label: "Produits" },
  { key: "about", label: "À propos" },
];

function useShop(id) {
  const [state, setState] = useState({ shop: undefined, error: null });

  const load = useCallback(async () => {
    try {
      setState({ shop: await fetchShop(id), error: null });
    } catch (error) {
      setState((s) => ({ ...s, error }));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}

function useShopProducts(shopId, search) {
  const [debounced, setDebounced] = useState("");
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const pageRef = useRef(1);
  const requestRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchPage = useCallback(
    async (page) => {
      const request = ++requestRef.current;
      setLoading(true);
      try {
        const res = await fetchShopProducts({
          shopId,
          page,
          search: debounced,
        });
        if (request !== requestRef.current) return; // une recherche plus récente a pris le relais
        setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setHasMore(res.hasMore);
        pageRef.current = page;
      } catch {
        if (request === requestRef.current) setHasMore(false);
      } finally {
        if (request === requestRef.current) setLoading(false);
      }
    },
    [shopId, debounced],
  );

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  return {
    items,
    loading,
    loadMore: () => hasMore && !loading && fetchPage(pageRef.current + 1),
    reload: () => fetchPage(1),
  };
}

function Chip({ icon: Icon, text, color = COLORS.dark, onPress }) {
  return (
    <Pressable
      style={[MAINS.cartMetaRow, { backgroundColor: COLORS.border }]}
      disabled={!onPress}
      onPress={onPress}
    >
      <Icon size={14} color={color} />
      <Text style={MAINS.label}>{text}</Text>
    </Pressable>
  );
}

export default function ShopPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const openSearch = useOpenSearch();
  const openProduct = useOpenProduct();
  const destination = useDestination();
  const { isFavorite, toggle } = useFavorites();
  const { shop, error, reload } = useShop(id);
  const [tab, setTab] = useState("products");
  const [search, setSearch] = useState("");
  const products = useShopProducts(id, search);
  const refreshControl = useRefreshControl(() =>
    Promise.all([reload(), products.reload()]),
  );

  if (shop === undefined) {
    return (
      <View style={MAINS.container}>
        <Header showBack title="Boutique" />
        {error ? (
          <EmptyState
            icon={error.status === 404 ? Store : WifiOff}
            title={
              error.status === 404
                ? "Boutique introuvable"
                : "Une erreur est survenue"
            }
            text={getErrorMessage(error)}
            actionLabel={error.status === 404 ? undefined : "Réessayer"}
            onAction={reload}
          />
        ) : (
          <Loader size="small" />
        )}
      </View>
    );
  }

  const deliverable = !destination.code || !!getZone(shop, destination.code);
  const served = [...new Set(shop.zones.flatMap((z) => z.countryNames))];
  const servedText =
    served.length > 2 ? `${served.slice(0, 2).join(", ")}…` : served.join(", ");
  const rating = shop.rating ?? {};
  const type = TYPES.find((t) => t.value === shop.type)?.label;
  const since = new Date(shop.createdAt).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const header = (
    <View style={MAINS.gap}>
      <View style={MAINS.loadingImg}>
        {!!shop.coverImage && (
          <LoadingImage
            source={shop.coverImage}
            resizeMode="cover"
            style={{ width: "100%", height: 140 }}
          />
        )}
      </View>

      <View style={MAINS.shop}>
        <View style={MAINS.logoShop} >
          <Avatar name={shop.name} uri={shop.logo} />
        </View>
        <View >
          <View style={[MAINS.qtyBox, { gap: 6 }]}>
            <Text style={MAINS.h1}>{shop.name}</Text>
            {shop.verified && <ShieldCheck size={18} color={COLORS.green} />}
          </View>
          {rating.count > 0 && (
            <View style={[MAINS.qtyBox, { gap: 6 }]}>
              <Star size={16} color={COLORS.warning} fill={COLORS.warning} />
              <Text style={MAINS.h4}>{rating.average.toFixed(1)}</Text>
              <Text style={MAINS.span}>({rating.count} avis)</Text>
            </View>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          <Chip icon={MapPin} text={shop.countryName} />
          {!!servedText && (
            <Chip
              icon={Truck}
              text={`Livraison : ${servedText}`}
              onPress={() => setTab("about")}
            />
          )}
          {shop.verified && (
            <Chip
              icon={ShieldCheck}
              text="Boutique vérifiée"
              color={COLORS.green}
            />
          )}
        </ScrollView>

        <View style={MAINS.optionRow}>
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <Pressable
                key={t.key}
                style={[MAINS.optionChip, active && MAINS.optionChipActive]}
                onPress={() => setTab(t.key)}
              >
                <Text
                  style={[
                    MAINS.optionChipText,
                    active && MAINS.optionChipTextActive,
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {tab === "products" && (
          <Input
            icon={Search}
            placeholder="Rechercher dans cette boutique..."
            value={search}
            onChangeText={setSearch}
            searchStyle={{ backgroundColor: COLORS.border }}
          />
        )}
      </View>
    </View>
  );

  const about = (
    <View style={[MAINS.addrCard, MAINS.optionBlock, { marginHorizontal: 16 }]}>
      {!!shop.description && <Text style={MAINS.h4}>{shop.description}</Text>}
      <Text style={MAINS.h4}>
        {[shop.countryName, type].filter(Boolean).join(" · ")}
      </Text>
      <Text style={MAINS.h4}>Sur Voloo depuis {since}</Text>
      <Text style={MAINS.h4}>
        {shop.productCount} produit{shop.productCount > 1 ? "s" : ""}
      </Text>
      <View style={MAINS.divider} />
      <Text style={MAINS.h4}>Livraison</Text>
      {shop.zones.length === 0 && (
        <Text style={MAINS.h4}>
          Les modalités de livraison arrivent bientôt.
        </Text>
      )}
      {shop.zones.map((z, i) => (
        <View key={i} style={{ gap: 2 }}>
          <Text style={MAINS.label}>{z.countryNames.join(", ")}</Text>
          <Text style={MAINS.h4}>
            {z.fee > 0
              ? formatPrix(z.fee, shop.currency)
              : "Livraison gratuite"}
            {z.fee > 0 && z.freeAbove != null
              ? ` · gratuite dès ${formatPrix(z.freeAbove, shop.currency)}`
              : ""}
            {z.delay ? ` · ${z.delay}` : ""}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={MAINS.container}>
      <Header
        showBack
        title="Boutique"
        iconRight={[{ icon: Search, onPress: openSearch }]}
      />

      <FlatList
        data={tab === "products" ? products.items : []}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={[MAINS.gap, { paddingHorizontal: 16 }]}
        contentContainerStyle={[MAINS.gap, { paddingBottom: insets.bottom + (deliverable ? 24 : 110) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
        onEndReached={tab === "products" ? products.loadMore : undefined}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={header}
        ListEmptyComponent={
          tab === "about" ? (
            about
          ) : products.loading ? (
            <Loader size="small" />
          ) : (
            <EmptyState
              icon={PackageOpen}
              title="Aucun produit"
              text={
                search
                  ? "Aucun produit ne correspond à votre recherche."
                  : "Cette boutique n'a pas encore de produit."
              }
            />
          )
        }
        ListFooterComponent={
          products.loading && products.items.length > 0 ? (
            <Loader size="small" />
          ) : null
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggle}
            onPress={openProduct}
          />
        )}
      />

      {!deliverable && (
        <View style={[MAINS.banner, { paddingBottom: insets.bottom + 12 }]}>
          <Ban size={28} color={COLORS.badge} />
          <View style={MAINS.field}>
            <Text style={[MAINS.h4, { color: COLORS.badge }]}>
              Cette boutique ne livre pas vers{" "}
              {destination.country?.name ?? "votre pays"}.
            </Text>
            <Pressable hitSlop={8} onPress={() => router.push("/addresses")}>
              <Text style={MAINS.coLink}>Changer mon adresse de livraison</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

