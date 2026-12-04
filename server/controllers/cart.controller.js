require("module-alias/register");

const pricing = require("@/services/pricing.service");

async function quote(req, res) {
    res.json(await pricing.priceCart(req.body));
}

module.exports = { quote };