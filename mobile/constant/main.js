import { COLORS } from './theme';

export const MAINS = {
    // CONTAINER
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    boxMargin: {
        marginLeft: 0,
        marginBottom: 0
    },

    // BASE DE TEXT
    h1: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.dark
    },
    h2: {
        fontSize: 13,
        color: COLORS.muted
    },
    h3: {
        fontSize: 13,
        fontWeight: "500",
        color: COLORS.inactive,
        marginLeft: 4,
        marginBottom: 8
    },
    h4: {
        fontSize: 13,
        fontWeight: "500",
        color: COLORS.secondary,
    },
    h5: {
        fontSize: 14,
        fontWeight: "700",
        color: COLORS.dark,
    },
    h6: {
        fontSize: 13,
        lineHeight: 19,
        color: COLORS.secondary
    },

    // BASE DE BUTTON
    camera: {
        position: "absolute",
        top: 42,
        right: 0,
        bottom: 0,
        width: 24,
        height: 24,
        borderRadius: 20,
        backgroundColor: COLORS.gray,
        alignItems: "center",
        justifyContent: "center",

    },
    btn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: COLORS.orange,
        borderRadius: 6,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignSelf: "stretch",
        elevation: 1
    },
    btnOutline: {
        backgroundColor: COLORS.light,
        elevation: 0.5,
    },
    btnDanger: {
        backgroundColor: COLORS.badge,
    },
    btnDark: {
        backgroundColor: COLORS.dark,
    },
    btnDisabled: {
        opacity: 0.45
    },
    btnText: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: "700"
    },
    btnOutlineText: {
        color: COLORS.orange
    },
    qtyBtnDisabled: {
        opacity: 0.4
    },

    // HEADER
    header: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 10,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    group: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 6,
    },
    logo: {
        width: 130,
        height: 50,
        resizeMode: 'contain',
        overflow: 'hidden',
    },
    logoShop: {
        alignSelf: "flex-start",
        borderWidth: 3,
        borderColor: COLORS.white,
        borderRadius: 48,
        backgroundColor: COLORS.white,
    },
    shop: {
        paddingHorizontal: 16,
        marginTop: -44,
        gap: 12
    },
    cercle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.gray,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    maps: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        marginBottom: 14,
    },

    search: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 50,
        paddingHorizontal: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.gray,
        backgroundColor: COLORS.background,
    },

    // ICONES
    icon: {
        color: COLORS.dark,
    },
    boxIcon: {
        alignItems: "center",
        justifyContent: "center"
    },

    // TEXTES
    title: {
        fontSize: 18,
        color: COLORS.dark,
        fontWeight: '700',
    },
    small: {
        fontSize: 14,
        color: COLORS.dark,
        fontWeight: '600',
    },
    span: {
        fontSize: 12,
        color: COLORS.secondary,
        fontWeight: "400"
    },
    link: {
        textDecorationLine: "underline",
        color: COLORS.secondary
    },
    searchText: {
        fontSize: 15,
        color: COLORS.dark,
        padding: 0,
    },
    badgeText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '700',
    },
    titles: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: "800"
    },
    subtitle: {
        color: COLORS.white,
        fontSize: 14,
        opacity: 0.9
    },
    label: {
        fontSize: 12,
        fontWeight: "600",
        color: COLORS.dark
    },
    all: {
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.orange
    },

    // BADGE
    badge: {
        position: "absolute",
        top: -4,
        right: -4,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        paddingHorizontal: 4,
        backgroundColor: COLORS.badge,
        alignItems: "center",
        justifyContent: "center",
    },

    // BUTTOM SHEET
    sheet: {
        height: "80%",
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        gap: 30
    },

    // SEARCH SCREEN
    top: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: COLORS.white
    },
    topBox: {
        marginTop: "20%",
        gap: 12
    },
    field: {
        flex: 1,
    },
    gap: {
        gap: 12
    },
    btnRow: {
        flexDirection: "row",
        gap: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.dark,
        padding: 0,
    },

    // SEPARATEUR
    separateur: {
        width: 1,
        height: 22,
        backgroundColor: COLORS.muted
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 8
    },

    // BANNERS
    card: {
        aspectRatio: 16 / 7,
        borderRadius: 6,
        overflow: "hidden",
        justifyContent: "center"
    },
    image: {
        width: "100%",
        height: "100%"
    },
    textBox: {
        padding: 20,
        gap: 4
    },
    dots: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 6,
        marginTop: 10
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: COLORS.muted
    },
    dotActive: {
        width: 18,
        backgroundColor: COLORS.orange
    },
    boxs: {
        overflow: "hidden",
        backgroundColor: COLORS.gray,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderStyle: "dashed",
    },
    banner: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 16,
        backgroundColor: COLORS.light,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },

    // CATEGORYS
    head: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16
    },
    list: {
        paddingHorizontal: 16,
        gap: 14
    },
    item: {
        width: 72,
        alignItems: "center",
        gap: 6
    },
    circle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center"
    },
    circleActive: {
        borderWidth: 1,
        borderColor: COLORS.orange
    },
    labelActive: {
        color: COLORS.orange,
        fontWeight: "700",
    },

    // PRODUCTS HOME
    homeHeader: {
        gap: 20,
        marginBottom: 12,
    },
    productList: {
        paddingVertical: 16,
        paddingBottom: 24,
    },
    productRow: {
        paddingHorizontal: 16,
        gap: 12,
        marginBottom: 12,
    },
    productCard: {
        backgroundColor: COLORS.white,
        borderRadius: 10,
        overflow: "hidden",
    },
    productImageBox: {
        aspectRatio: 1,
        backgroundColor: COLORS.gray,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    heartButton: {
        position: "absolute",
        top: 8,
        right: 8,
        width: 38,
        height: 38,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        alignItems: "center",
        justifyContent: "center",
    },
    discountTag: {
        position: "absolute",
        top: 8,
        left: 8,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: COLORS.light,
    },
    discountText: {
        color: COLORS.orange,
        fontSize: 12,
        fontWeight: "700",
    },
    productInfo: {
        padding: 10,
        gap: 6,
    },
    prixRow: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 6,
    },
    prixold: {
        fontSize: 12,
        color: COLORS.secondary,
        textDecorationLine: "line-through",
    },
    Indicator: {
        paddingVertical: 24,
        alignItems: "center",
        gap: 8
    },

    // FAVORITES + PAGE VIDE 
    emptyBox: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        paddingHorizontal: 16
    },
    emptyCircle: {
        width: 80,
        height: 80,
        borderRadius: 50,
        backgroundColor: COLORS.white,
        alignItems: "center",
        justifyContent: "center"
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.secondary,
        textAlign: "center"
    },

    // DETAIL DU PRODUCT
    detailImage: {
        width: "100%",
        backgroundColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center"
    },
    loadingImg: {
        height: 140,
        backgroundColor: COLORS.light,
        overflow: "hidden"
    },
    optionBlock: {
        gap: 10
    },
    optionRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,

    },
    optionChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        minWidth: 44,
        justifyContent: "center",
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor: COLORS.border
    },
    colorRing: {
        padding: 3,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "transparent",
    },
    colorRingActive: {
        borderColor: COLORS.orange,
    },
    colorSwatch: {
        width: 26,
        height: 26,
        borderRadius: 50,
        overflow: "hidden"
    },
    optionChipActive: {
        borderColor: COLORS.orange,
        backgroundColor: COLORS.orange
    },
    optionChipText: {
        fontSize: 14,
        color: COLORS.dark
    },
    optionChipTextActive: {
        color: COLORS.white,
        fontWeight: "700"
    },
    stockText: {
        fontSize: 13,
        fontWeight: "600"
    },
    cartStepper: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 8,
        paddingVertical: 6
    },
    qtyBtn: {
        width: 45,
        height: 45,
        borderRadius: 50,
        backgroundColor: COLORS.orange,
        alignItems: "center",
        justifyContent: "center"
    },
    qteCart: {
        width: 26,
        height: 26,
        borderRadius: 20,
        backgroundColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center"
    },
    qtyBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    bottomBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        paddingHorizontal: 16,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.white
    },
    boxBar: {
        paddingHorizontal: 16,
        paddingTop: 10,
        backgroundColor: COLORS.white,
        paddingBottom: 10
    },

    // PANIER 
    destBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: COLORS.white,
        borderRadius: 6,
        padding: 12,
    },
    cartWarn: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.badge,
        backgroundColor: COLORS.light,
        padding: 12
    },
    cartList: {
        padding: 16,
        gap: 6,
        marginBottom: 14
    },
    cartGroup: {
        backgroundColor: COLORS.white,
        borderRadius: 6,
        overflow: "hidden"
    },
    cartLine: {
        flexDirection: "row",
        gap: 12,
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    cartThumb: {
        width: 76,
        height: 76,
        borderRadius: 6,
        backgroundColor: COLORS.gray,
        overflow: "hidden"
    },
    cartLineInfo: {
        flex: 1,
        gap: 4
    },
    cartMetaRow: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: COLORS.gray,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 4,
        gap: 6,
    },
    cartDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border
    },

    // MESSAGE TOAST
    // btnDanger: {
    //     backgroundColor: "#DC2626",
    //     borderColor: "#DC2626",
    // },
    toast: {
        position: "absolute",
        zIndex: 999,
        elevation: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: COLORS.green,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    toastText: {
        flex: 1,
        color: COLORS.white,
        fontSize: 14,
        fontWeight: "500"
    },
    dialogBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        alignItems: "center",
        justifyContent: "center",
    },
    backdrop: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(20,24,31,0.5)",
    },
    dialogCard: {
        width: "100%",
        maxWidth: 380,
        backgroundColor: COLORS.white,
        borderRadius: 6,
        padding: 20,
        gap: 8
    },
    dialogTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: "700",
        color: COLORS.dark
    },
    dialogText: {
        fontSize: 14,
        lineHeight: 20,
        color: COLORS.secondary
    },
    dialogActions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 14
    },
    dialogHead: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12
    },

    // FORMULAIRES
    formFieldError: {
        borderColor: COLORS.badge
    },
    formError: {
        fontSize: 12,
        color: COLORS.badge,
        marginTop: 4,
        marginLeft: 4
    },
    checkBox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 1
    },
    checkBoxOn: {
        backgroundColor: COLORS.orange,
        borderColor: COLORS.orange
    },
    checkText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 20,
        color: COLORS.dark
    },

    // AUTHENTIFICATION
    authHero: {
        height: 330,
        paddingBottom: 28,
        justifyContent: "center",
        paddingHorizontal: 24,
        backgroundColor: COLORS.light
    },
    authHeroImage: {
        position: "absolute",
        top: 50,
        right: -60,
        width: "100%",
        height: "100%",
    },
    authHeroText: {
        maxWidth: "55%"
    },
    authLogo: {
        width: 170,
        height: 54,
        resizeMode: "contain"
    },
    authCard: {
        flexGrow: 1,
        marginTop: -28,
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 16,
        paddingTop: 28,
        gap: 14
    },
    authBack: {
        width: 40,
        height: 40,
        justifyContent: "center"
    },
    authTitre: {
        fontSize: 22,
        color: COLORS.dark,
        fontWeight: "700",
        textTransform: "uppercase",
        marginBottom: 12
    },
    authLinkRow: {
        alignSelf: "flex-end",
    },

    // ACCOUNT 
    accountPage: {
        padding: 16,
        gap: 18,
        paddingBottom: 32
    },
    profileCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        backgroundColor: COLORS.white,
        borderRadius: 6,
        padding: 16
    },
    welcomeCard: {
        backgroundColor: COLORS.white,
        borderRadius: 6,
        padding: 20,
        gap: 12
    },
    profileAvatar: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.light
    },
    menuGroup: {
        backgroundColor: COLORS.white,
        borderRadius: 6,
        overflow: "hidden"
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 14
    },
    menuItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.background
    },
    menuIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: COLORS.gray,
        alignItems: "center",
        justifyContent: "center"
    },
    menuIconDanger: {
        backgroundColor: "#FEE2E2"
    },
    menuLabel: {
        flex: 1,
        fontSize: 15,
        fontWeight: "600",
        color: COLORS.dark
    },

    // ADRESSE DE LIVRAISON
    addrCard: {
        backgroundColor: COLORS.white,
        borderRadius: 6,
        padding: 16,
        gap: 4
    },
    addrHead: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 6
    },

    // PAIEMENT OPTIONS
    payRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    payRowOn: {
        borderColor: COLORS.orange,
        backgroundColor: COLORS.light
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
        left: 4,
        right: 4
    },
    radioOn: {
        borderColor: COLORS.orange
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.orange
    },

    // CODE PROMO INPUT
    promoBox: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 6,
        backgroundColor: COLORS.white,
        paddingLeft: 12,
        marginTop: 6,
        marginBottom: 6,
        gap: 8
    },
    promoSep: {
        width: 1,
        alignSelf: "stretch",
        backgroundColor: COLORS.border
    },
    promoBtn: {
        paddingHorizontal: 16,
        justifyContent: "center",
        alignItems: "center"
    },

    // ORDER SUCCESS
    successBox: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        gap: 12
    },
    successCircle: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: COLORS.green,
        alignItems: "center",
        justifyContent: "center"
    },

    // COMMANDE PRODUCT
    coGroup: {
        gap: 8
    },
    coLink: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.orange,
        paddingVertical: 6
    },
    coAccent: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.orange
    },
    coAddrBox: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 6,
        padding: 12,
        gap: 2
    },
    prodGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        rowGap: 14
    },
    prodItem: {
        width: "50%",
        flexDirection: "row",
        gap: 10,
        paddingRight: 8
    },
    prodThumb: {
        width: 52,
        height: 60,
        borderRadius: 6,
        backgroundColor: COLORS.gray,
        overflow: "hidden"
    },

    // PAYMENT HERO
    payHero: {
        alignItems: "center",
        gap: 6,
        paddingVertical: 20
    },
    payAmount: {
        fontSize: 32,
        fontWeight: "800",
        color: COLORS.dark
    },
    payInfo: {
        flexDirection: "row",
        gap: 10,
        backgroundColor: COLORS.light,
        borderRadius: 6,
        padding: 12
    },
    payInfoText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.badge
    },

    // ORDER CARD DETAILS
    ordBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderRadius: 6,
        padding: 14
    },

    ordChipRow: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
    ordPill: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start" },
    ordPillText: { fontSize: 12, fontWeight: "700" },
    ordTrack: { flexDirection: "row", paddingVertical: 4 },
    ordStep: { flex: 1, alignItems: "center" },
    ordStepLine: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
    ordLine: {
        flex: 1,
        height: 2,
        backgroundColor: COLORS.border
    },
    ordLineOn: {
        backgroundColor: COLORS.orange
    },
    ordCircle: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: COLORS.muted,
        backgroundColor: COLORS.white
    },
    ordCircleOn: {
        backgroundColor:
            COLORS.orange,
        borderColor: COLORS.orange
    },
    ordCircleNow: { borderWidth: 4, borderColor: "#FFD2BF" },
    ordStepLabel: {
        fontSize: 11,
        fontWeight: "600",
        color: COLORS.dark,
        marginTop: 6,
        textAlign: "center"
    },
    ordStepDate: {
        fontSize: 10,
        color: COLORS.secondary,
        textAlign: "center"
    },
    ordItem: { flexDirection: "row", alignItems: "center", gap: 12 },
    ordItemPrice: { fontSize: 14, fontWeight: "700", color: COLORS.dark },
    ordTrackBox: {
        backgroundColor: COLORS.background,
        borderRadius: 6,
        padding: 12,
        gap: 4
    },
    ordThumbRow: {
        flexDirection: "row",
        gap: 10
    },
    ordDev: { alignSelf: "center", borderWidth: 1, borderStyle: "dashed", borderColor: "#9CA3AF", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },

    // GALERIE
    vendBage: {
        position: "absolute",
        top: 12,
        left: 12,
        backgroundColor: COLORS.orange
    },
    zoom: {
        position: "absolute",
        right: 12,
        bottom: 12,
        backgroundColor: COLORS.dark,
        alignItems: "center",
        justifyContent: "center"
    },
    thumb: {
        width: 52,
        height: 52,
        borderRadius: 6,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "transparent",
        backgroundColor: COLORS.gray
    },
    thumbOn: {
        borderColor: COLORS.orange
    },
    zoomModal: {
        position: "absolute",
        left: 16,
        right: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    pdHint: { fontSize: 13, fontWeight: "600", color: COLORS.orange },

    trust: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.border,
        marginHorizontal: 16,
        marginVertical: 16,
        borderRadius: 6,
        padding: 12
    },
    trustItem: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },
    trustSep: {
        borderLeftWidth: 1,
        borderLeftColor: COLORS.muted,
        paddingLeft: 10,
        marginLeft: 10
    },

    // PIED DE PAGE
    cartBtn: {
        width: 48,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
        alignItems: "center",
        justifyContent: "center"
    },
}