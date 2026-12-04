require("module-alias/register");

const router = require("express").Router();
const Shop = require("@/models/shop.model");
const { COUNTRIES, DIAL_CODES, getCountryName } = require("@/constant/countries");
const { SHOP_STATUS } = require("@/constant/status");
const { CURRENCY_INFO, BASE_CURRENCY } = require("@/constant/currencies");

router.get("/countries", async (_req, res) => {
    const served = new Set(await Shop.distinct("zones.countries", { status: SHOP_STATUS.ACTIVE }));

    const countries = COUNTRIES.map((code) => ({
        code,
        name: getCountryName(code),
        dial: DIAL_CODES[code],
        delivers: served.has(code),
    })).sort((a, b) => a.name.localeCompare(b.name, "fr"));

    res.set("Cache-Control", "public, max-age=300");
    res.json({ countries });
});

router.get("/currencies", (_req, res) => {
    res.set("Cache-Control", "public, max-age=300");
    res.json({
        base: BASE_CURRENCY,
        currencies: Object.entries(CURRENCY_INFO).map(([code, i]) => ({
            code,
            symbol: i.symbol,
            decimals: i.decimals,
        })),
    });
});

module.exports = router;