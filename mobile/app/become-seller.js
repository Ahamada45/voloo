import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Building2,
  FileText,
  MapPin,
  Store,
  WifiOff,
  CreditCard,
  Truck,
} from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { COLORS } from "@/constant/theme";
import { BASE_CURRENCY } from "@/constant/currencies";
import { DEFAULT_COUNTRY, stripDial } from "@/constant/countries";
import { TYPES } from "@/constant/types";
import { STATUS_VIEW } from "@/constant/status";
import Header from "@/components/navs/header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import PhoneInput from "@/components/ui/phoneInput";
import CountryPicker from "@/components/ui/countryPicker";
import CurrencySelect from "@/components/ui/currencySelect";
import ImageField from "@/components/ui/imageField";
import EmptyState from "@/components/ui/emptyState";
import Loader from "@/components/ui/loader";
import { useToast } from "@/context/feedbackContext";
import { useCountries } from "@/hooks/useCountries";
import { useMyShop } from "@/hooks/useMyShop";
import { getErrorMessage } from "@/services/api";
import { submitShopRequest } from "@/services/shop";
import { fieldErrors } from "@/utils/errors";
import { isPhoneValid } from "@/utils/validators";
import { useRouter } from "expo-router";
import MenuGroup from "@/components/account/menuGroup";
import MenuItem from "@/components/account/menuItem";
import { useOpenShop } from "@/hooks/useOpenShop";

function validate(f, country) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Entrez le nom de la boutique";
  if (f.description.trim().length < 10)
    e.description = "Décrivez votre boutique (10 caractères minimum)";
  if (f.city.trim().length < 2) e.city = "Entrez la ville";
  if (f.address.trim().length < 5) e.address = "Entrez l'adresse complète";
  if (!isPhoneValid(f.phone, country)) e.phone = "Numéro de téléphone invalide";
  return e;
}

function ShopForm({ initial, onSubmitted }) {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { countries, getCountry } = useCountries();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(() => ({
    type: initial?.type ?? "individual",
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    country: initial?.country ?? DEFAULT_COUNTRY.code,
    city: initial?.city ?? "",
    address: initial?.address ?? "",
    phone: stripDial(initial?.phone ?? ""),
    currency: initial?.currency ?? BASE_CURRENCY,
    logo: initial?.logo ?? null,
    coverImage: initial?.coverImage ?? null,
  }));

  const country = getCountry(form.country) ?? DEFAULT_COUNTRY;

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async () => {
    const e = validate(form, country);
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const { shop, message } = await submitShopRequest({
        type: form.type,
        name: form.name.trim(),
        description: form.description.trim(),
        country: form.country,
        city: form.city.trim(),
        address: form.address.trim(),
        phone:
          country.dial + form.phone.replace(/[\s.-]/g, "").replace(/^0/, ""),
        currency: form.currency,
        logo: form.logo,
        coverImage: form.coverImage,
      });
      toast.success(message);
      onSubmitted(shop);
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...fieldErrors(err) }));
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={MAINS.field} behavior="padding">
      <ScrollView
        contentContainerStyle={[
          MAINS.cartList,
          MAINS.gap,
          { backgroundColor: COLORS.white, marginTop: 10 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={MAINS.span}>
          Présentez votre boutique. Ces informations sont propres à la boutique
          et distinctes de votre compte. Notre équipe examine chaque demande
          avant de l'activer.
        </Text>
        <View style={MAINS.divider} />

        {/* LA BOUTIQUE */}
        <Text style={MAINS.h4}>Type de vendeur</Text>
        <View style={MAINS.optionRow}>
          {TYPES.map((t) => {
            const active = form.type === t.value;
            return (
              <Pressable
                key={t.value}
                style={[MAINS.optionChip, active && MAINS.optionChipActive]}
                onPress={() => set("type")(t.value)}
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
        <Input
          icon={Store}
          placeholder="Nom de la boutique"
          value={form.name}
          onChangeText={set("name")}
          error={errors.name}
          autoCapitalize="words"
        />
        <Input
          icon={FileText}
          placeholder="Description de la boutique"
          value={form.description}
          onChangeText={set("description")}
          error={errors.description}
          multiline
          numberOfLines={4}
        />

        {/* LOCALISATION ET CONTACT */}
        <Text style={MAINS.h4}>Pays de la boutique</Text>
        <CountryPicker
          countries={countries}
          value={form.country}
          onSelect={set("country")}
        />
        <Input
          icon={Building2}
          placeholder="Ville"
          value={form.city}
          onChangeText={set("city")}
          error={errors.city}
          autoCapitalize="words"
        />
        <Input
          icon={MapPin}
          placeholder="Adresse de la boutique"
          value={form.address}
          onChangeText={set("address")}
          error={errors.address}
          autoCapitalize="words"
        />
        <PhoneInput
          country={country}
          locked
          value={form.phone}
          onChangeText={set("phone")}
          error={errors.phone}
        />

        {/* DEVISE */}
        <Text style={MAINS.h4}>Devise de vos prix</Text>
        <CurrencySelect
          value={form.currency}
          onSelect={set("currency")}
          error={errors.currency}
        />
        <Text style={[MAINS.span, { color: COLORS.badge }]}>
          NB. la devise ne pourra plus être modifiée une fois votre boutique
          validée.
        </Text>

        {/* IMAGES */}
        <ImageField
          label="Photo de couverture (facultatif)"
          purpose="shop-cover"
          aspect={[16, 9]}
          value={form.coverImage}
          onChange={set("coverImage")}
        />
        <ImageField
          label="Logo (facultatif)"
          purpose="shop-logo"
          round
          value={form.logo}
          onChange={set("logo")}
          hint="Une image carrée donne le meilleur résultat."
        />
      </ScrollView>

      <View style={[MAINS.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={initial ? "Renvoyer ma demande" : "Envoyer ma demande"}
          style={MAINS.field}
          loading={loading}
          onPress={submit}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function StatusView({ shop, onEdit }) {
  const router = useRouter();
  const openShop = useOpenShop();
  const view = STATUS_VIEW[shop.status] ?? STATUS_VIEW.pending;
  const Icon = view.icon;
  const type = TYPES.find((t) => t.value === shop.type)?.label;

  return (
    <ScrollView
      contentContainerStyle={[MAINS.cartList, MAINS.gap]}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[MAINS.welcomeCard, MAINS.center, MAINS.gap, { padding: 16 }]}
      >
        <View style={[MAINS.circle, { backgroundColor: view.color + "1A" }]}>
          <Icon size={32} color={view.color} />
        </View>
        <Text style={MAINS.h1}>{view.title}</Text>
        <Text style={[MAINS.span, { textAlign: "center" }]}>{view.text}</Text>
        {!!shop.statusReason && (
          <Text
            style={[MAINS.span, { color: COLORS.badge, textAlign: "center" }]}
          >
            Motif : {shop.statusReason}
          </Text>
        )}
      </View>

      <View style={MAINS.welcomeCard}>
        <Text style={MAINS.h1}>{shop.name}</Text>
        {!!shop.description && (
          <Text style={MAINS.h4}>{shop.description}</Text>
        )}
        {!!shop.address && (
          <Text style={MAINS.h4}>
            {[shop.address, shop.city].filter(Boolean).join(", ")}
          </Text>
        )}
        <Text style={MAINS.h4}>
          {[shop.countryName, type, shop.currency].filter(Boolean).join(" · ")}
        </Text>
      </View>
      {shop.status === "active" && (
        <>
          <Button
            title="Voir ma boutique"
            variant="outline"
            onPress={() => openShop(shop.id)}
          />
          <MenuGroup title="Configuration de la boutique">
            <MenuItem
              icon={Truck}
              label="Livraison"
              value={shop.setup?.zones ? "Configurée" : "À configurer"}
              onPress={() => router.push("/seller-delivery")}
            />
            <MenuItem
              icon={CreditCard}
              label="Paiements"
              value={shop.setup?.payments ? "Configurés" : "À configurer"}
              onPress={() => router.push("/seller-payments")}
            />
          </MenuGroup>
        </>
      )}

      {shop.status === "rejected" && (
        <Button title="Modifier ma demande" onPress={onEdit} />
      )}
    </ScrollView>
  );
}

export default function BecomeSeller() {
  const { shop, setShop, error, reload } = useMyShop();
  const [editing, setEditing] = useState(false);

  let body;
  if (shop === undefined) {
    body = error ? (
      <EmptyState
        icon={WifiOff}
        title={
          error.status === 0
            ? "Connexion impossible"
            : "Une erreur est survenue"
        }
        text={getErrorMessage(error)}
        actionLabel="Réessayer"
        onAction={reload}
      />
    ) : (
      <Loader size="small" />
    );
  } else if (shop === null || editing) {
    body = (
      <ShopForm
        initial={shop}
        onSubmitted={(s) => {
          setShop(s);
          setEditing(false);
        }}
      />
    );
  } else {
    body = <StatusView shop={shop} onEdit={() => setEditing(true)} />;
  }

  return (
    <View style={MAINS.container}>
      <Header
        showBack
        title={shop?.status === "active" ? "Ma boutique" : "Devenir vendeur"}
      />
      {body}
    </View>
  );
}
