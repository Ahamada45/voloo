require("module-alias/register");

const shopService = require("@/services/shop.service");
const { MESSAGES } = require("@/constant/message");

const C = MESSAGES.CATALOG;

const getMine = async (req, res) => res.json({ shop: await shopService.getMyShop(req.user) });

const submit = async (req, res) => {
    const { shop, resubmitted } = await shopService.requestShop(req.user, req.body);
    res.status(resubmitted ? 200 : 201).json({
        message: resubmitted ? C.SHOP_RESUBMITTED : C.SHOP_REQUESTED,
        shop,
    });
};

module.exports = { getMine, submit };