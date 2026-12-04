const PAYMENTS = {
    COD: "cod",
    CARD: "card",
    BANK: "bank",
    PAYPAL: "paypal",
};

const isOnline = (method) => method !== PAYMENTS.COD;

module.exports = { PAYMENTS, isOnline };