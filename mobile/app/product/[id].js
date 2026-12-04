import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronDown,
  ChevronUp,
  Headset,
  Heart,
  PackageOpen,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Star,
  Truck,
  Store,
} from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { MESSAGES } from "@/constant/messages";
import { getCountry } from "@/constant/countries";
import { PAYMENT_METHODS } from "@/constant/payments";
import Header from "@/components/navs/header";
import Loader from "@/components/ui/loader";
import Stars from "@/components/ui/stars";
import Button from "@/components/ui/button";
import QuantityStepper from "@/components/ui/quantityStepper";
import LoadingImage from "@/components/ui/loadingImage";
import Gallery from "@/components/product/gallery";
import { useCart } from "@/context/cartContext";
import { useFavorites } from "@/context/favoritesContext";
import { useToast } from "@/context/feedbackContext";
import { useCartActions } from "@/hooks/useCartActions";
import { formatBadge, useBadgeCounts } from "@/hooks/useBadgeCounts";
import { useDestination } from "@/hooks/useDestination";
import { useOpenSearch } from "@/hooks/useOpenSearch";
import { useStartCheckout } from "@/hooks/useStartCheckout";
import { fetchProduct } from "@/services/products";
import { formatPrix } from "@/utils/format";
import { allowedPayments, getZone } from "@/utils/shipping";
import {
  findVariant,
  getColors,
  getSizes,
  getStock,
  hasStock,
  isAvailable,
  lineKey,
} from "@/utils/product";
import EmptyState from "@/components/ui/emptyState";
import { useOpenShop } from "@/hooks/useOpenShop";

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const openShop = useOpenShop();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const destination = useDestination();
  const { isFavorite, toggle } = useFavorites();
  const { add, getQuantity } = useCart();
  const { addItem, changeQuantity } = useCartActions();
  const counts = useBadgeCounts();
  const openSearch = useOpenSearch();
  const startCheckout = useStartCheckout();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [descOpen, setDescOpen] = useState(false);

  useEffect(() => {
    fetchProduct(id)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const favorite = isFavorite(id);
  const FavIcon = useMemo(
    () => (props) => (
      <Heart
        {...props}
        color={favorite ? COLORS.orange : COLORS.dark}
        fill={favorite ? COLORS.orange : "none"}
      />
    ),
    [favorite],
  );

  // ---------- OPTIONS ----------
  const images = product?.images ?? [];
  const colors = getColors(product);
  const sizes = getSizes(product);
  const colorValue = color ?? (colors.length === 1 ? colors[0].hex : null);
  const sizeValue = size ?? (sizes.length === 1 ? sizes[0] : null);
  const colorLabel = colors.find((c) => c.hex === colorValue)?.label;

  const hasVariants = (product?.variants?.length ?? 0) > 0;
  const variant = product ? findVariant(product, colorValue, sizeValue) : null;
  const needsChoice = hasVariants && !variant;
  const stock = product ? getStock(product, variant) : 0;
  const totalStock = hasVariants
    ? product.variants.reduce((n, v) => n + v.stock, 0)
    : (product?.stock ?? 0);
  const key = product ? lineKey(product.id, variant) : null;
  const cartQty = key && !needsChoice ? getQuantity(key) : 0;

  // ---------- LIVRAISON ----------
  const countryName = getCountry(destination.code)?.name ?? destination.code;
  const zone = product?.shop ? getZone(product.shop, destination.code) : null;
  const deliverable = !product?.shop || !!zone;
  const payments = product?.shop
    ? allowedPayments(product.shop, destination.code)
    : [];
  const online = payments.some((p) => PAYMENT_METHODS[p]?.online);

  const missing = [
    colors.length > 0 && !colorValue && "une couleur",
    sizes.length > 0 && !sizeValue && "une taille",
  ]
    .filter(Boolean)
    .join(" et ");

  const blocked = needsChoice || stock <= 0 || !deliverable;
  const addLabel = !deliverable
    ? "Non livrable"
    : needsChoice
      ? "Choisir une option"
      : stock <= 0
        ? "Rupture de stock"
        : "Ajouter au panier";

  const discount = product?.prixold
    ? Math.round((1 - product.prix / product.prixold) * 100)
    : 0;
  const currency = product?.shop?.currency;
  const shownStock = needsChoice ? totalStock : stock;
  const stockPill =
    shownStock <= 0
      ? { label: "Rupture", bg: COLORS.light, fg: COLORS.badge }
      : shownStock <= 5
        ? {
          label: `Plus que ${shownStock}`,
          bg: COLORS.light,
          fg: COLORS.badge,
        }
        : { label: "En stock", bg: COLORS.yello, fg: COLORS.green };

  // ---------- ACTIONS ----------
  const pickColor = (c) => {
    setColor(c.hex);
    const i = c.image ? images.indexOf(c.image) : -1;
    if (i >= 0) setImageIndex(i);
    if (sizeValue && !isAvailable(product, { color: c.hex, size: sizeValue }))
      setSize(null);

    const inStock = sizes.filter((s) =>
      hasStock(product, { color: c.hex, size: s }),
    );
    if (inStock.length === 1) setSize(inStock[0]);
    else if (sizeValue && !inStock.includes(sizeValue)) setSize(null);
  };

  const pickSize = (s) => {
    setSize(s);

    const inStock = colors.filter((c) =>
      hasStock(product, { color: c.hex, size: s }),
    );
    if (inStock.length === 1) {
      const only = inStock[0];
      setColor(only.hex);
      const i = only.image ? images.indexOf(only.image) : -1;
      if (i >= 0) setImageIndex(i);
    } else if (colorValue && !inStock.some((c) => c.hex === colorValue)) {
      setColor(null);
    }
  };

  const buyNow = () => {
    add(product, variant, 1);
    startCheckout();
  };

  const trust = [
    {
      icon: Truck,
      title: zone ? `Livraison vers ${countryName}` : "Non livrable",
    },
    {
      icon: ShieldCheck,
      title: online ? "Paiement sécurisé" : "Paiement",
    },
    { icon: Headset, title: "Support 24/7" },
  ];

  const longDesc = (product?.description?.length ?? 0) > 140;

  return (
    <View style={MAINS.container}>
      <Header
        showBack
        title="Détails"
        iconRight={[
          { icon: Search, onPress: openSearch },
          { icon: FavIcon, onPress: () => toggle(id) },
        ]}
      />
      {loading ? (
        <Loader size="small" style={MAINS.center} />
      ) : !product ? (
        <EmptyState icon={PackageOpen} text="aucun produit pour le moment." />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Gallery
              images={images}
              index={imageIndex}
              onIndexChange={setImageIndex}
              badge={product.badge ?? null}
            />

            <View style={MAINS.addrCard}>
              <Text style={MAINS.h1}>{product.name}</Text>
              {!!product.shop && (
                <Pressable
                  style={[MAINS.qtyBox, { gap: 6, flexWrap: "wrap" }]}
                  onPress={() => openShop(product.shop)}
                >
                  <Store size={18} color={COLORS.orange} />
                  <Text style={MAINS.link}>{product.shop.name}</Text>
                  {product.shop.rating?.count > 0 && (
                    <>
                      <Star
                        size={16}
                        color={COLORS.warning}
                        fill={COLORS.warning}
                      />
                      <Text style={MAINS.h4}>
                        {product.shop.rating.average.toFixed(1)}
                      </Text>
                      <Text style={MAINS.span}>
                        ({product.shop.rating.count} avis)
                      </Text>
                    </>
                  )}
                </Pressable>
              )}
              <Stars
                rating={product.rating?.average ?? 0}
                count={product.rating?.count ?? 0}
              />
              <View style={MAINS.row}>
                <View
                  style={[
                    MAINS.prixRow,
                    MAINS.gap,
                    MAINS.field,
                    { flexWrap: "wrap" },
                  ]}
                >
                  <Text style={MAINS.h1}>
                    {formatPrix(product.prix, currency)}
                  </Text>
                  {!!product.prixold && (
                    <Text style={[MAINS.prixold, { fontSize: 14 }]}>
                      {formatPrix(product.prixold, currency)}
                    </Text>
                  )}
                  {discount > 0 && (
                    <View
                      style={[
                        MAINS.discountTag,
                        {
                          position: "relative",
                          top: 0,
                          left: 0,
                        },
                      ]}
                    >
                      <Text style={MAINS.discountText}>-{discount}%</Text>
                    </View>
                  )}
                </View>
                <View
                  style={[MAINS.cartMetaRow, { backgroundColor: stockPill.bg }]}
                >
                  <Text style={[MAINS.label, { color: stockPill.fg }]}>
                    {stockPill.label}
                  </Text>
                </View>
              </View>

              {colors.length > 0 && (
                <View style={MAINS.gap}>
                  <Text style={MAINS.h1}>Couleur</Text>
                  <View style={MAINS.optionRow}>
                    {colors.map((c) => {
                      const active = colorValue === c.hex;
                      const dim = !hasStock(product, {
                        color: c.hex,
                        size: sizeValue,
                      });
                      return (
                        <Pressable
                          key={c.hex}
                          style={[
                            MAINS.colorRing,
                            active && MAINS.colorRingActive,
                            dim && { opacity: 0.35 },
                          ]}
                          onPress={() => pickColor(c)}
                        >
                          {c.image ? (
                            <View style={MAINS.colorSwatch}>
                              <LoadingImage
                                source={c.image}
                                resizeMode="cover"
                                style={[MAINS.image, { resizeMode: "contain" }]}
                                fallback={
                                  <View
                                    style={[
                                      MAINS.colorSwatch,
                                      { backgroundColor: c.hex },
                                    ]}
                                  />
                                }
                              />
                            </View>
                          ) : (
                            <View
                              style={[
                                MAINS.colorSwatch,
                                { backgroundColor: c.hex },
                              ]}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {sizes.length > 0 && (
                <View style={MAINS.gap}>
                  <Text style={MAINS.h1}>Taille</Text>
                  <View style={MAINS.optionRow}>
                    {sizes.map((s) => {
                      const active = sizeValue === s;
                      const out = !hasStock(product, {
                        color: colorValue,
                        size: s,
                      });
                      return (
                        <Pressable
                          key={s}
                          style={[
                            MAINS.optionChip,
                            active && MAINS.optionChipActive,
                            out && { opacity: 0.4 },
                          ]}
                          onPress={() => pickSize(s)}
                        >
                          <Text
                            style={[
                              MAINS.optionChipText,
                              active && MAINS.optionChipTextActive,
                              out && { textDecorationLine: "line-through" },
                            ]}
                          >
                            {s}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {needsChoice && hasVariants && (
                <Text style={MAINS.pdHint}>
                  Choisissez {missing || "une option disponible"}
                </Text>
              )}
            </View>

            {/* DESCRIPTION */}
            {!!product.description && (
              <View style={[MAINS.addrCard, { marginTop: 8 }]}>
                <Pressable
                  style={MAINS.row}
                  disabled={!longDesc}
                  onPress={() => setDescOpen((o) => !o)}
                >
                  <Text style={MAINS.h1}>Description</Text>
                  {longDesc &&
                    (descOpen ? (
                      <ChevronUp size={20} color={COLORS.dark} />
                    ) : (
                      <ChevronDown size={20} color={COLORS.dark} />
                    ))}
                </Pressable>
                <Text
                  style={[MAINS.emptyText, { textAlign: "none" }]}
                  numberOfLines={descOpen ? undefined : 4}
                >
                  {product.description}
                </Text>
              </View>
            )}

            {/* CONFIANCE */}
            <View style={MAINS.trust}>
              {trust.map((t, i) => {
                const Icon = t.icon;
                return (
                  <View
                    key={t.title}
                    style={[MAINS.trustItem, i > 0 && MAINS.trustSep]}
                  >
                    <Icon size={20} color={COLORS.dark} />
                    <View style={MAINS.field}>
                      <Text style={MAINS.label} numberOfLines={2}>
                        {t.title}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          {/* PIED DE PAGE : deux états */}
          <View
            style={[
              MAINS.bottomBar,
              {
                paddingBottom: insets.bottom + 12,
                gap: 6,
                justifyContent: "space-between",
              },
            ]}
          >
            <Pressable
              style={MAINS.cartBtn}
              onPress={() => router.navigate("/cart")}
            >
              <ShoppingBasket size={22} color={COLORS.dark} />
              {counts.shopping > 0 && (
                <View style={MAINS.badge}>
                  <Text style={MAINS.badgeText}>
                    {formatBadge(counts.shopping)}
                  </Text>
                </View>
              )}
            </Pressable>

            {cartQty > 0 ? (
              <>
                <QuantityStepper
                  fill
                  style={{ flex: 0, width: 140 }}
                  value={cartQty}
                  max={stock}
                  allowRemove
                  onChange={(q) =>
                    changeQuantity({ key, product }, q, {
                      askConfirm: false,
                      silent: true,
                    })
                  }
                />
                <View style={MAINS.boxIcon}>
                  <Text style={MAINS.h1}>Total</Text>
                  <Text style={MAINS.h1}>
                    {formatPrix(product.prix * cartQty)}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Button
                  title={addLabel}
                  disabled={blocked}
                  onPress={() => addItem(product, variant)}
                  style={MAINS.field}
                  styleText={{ fontSize: 13 }}
                />
                <Button
                  title="Acheter maintenant"
                  variant="dark"
                  disabled={blocked}
                  onPress={buyNow}
                  style={MAINS.field}
                  styleText={{ fontSize: 12 }}
                />
              </>
            )}
          </View>
        </>
      )}
    </View>
  );
}
