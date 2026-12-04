const PRODUCT_STATUS = {
    DRAFT: "draft",
    PENDING: "pending",
    PUBLISHED: "published",
    REJECTED: "rejected",
    ARCHIVED: "archived",
};
const SHOP_STATUS = {
    PENDING: "pending",
    ACTIVE: "active",
    SUSPENDED: "suspended",
    REJECTED: "rejected",
};
const ORDER_STATUS = {
    AWAITING_PAYMENT: "awaiting_payment",
    CONFIRMED: "confirmed",
    PREPARING: "preparing",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    CANCELLED: "cancelled",
    RETURNED: "returned",
};
const REFUND_STATUS = {
    NONE: "none",
    PENDING: "pending",
    DONE: "done"
}

module.exports = { PRODUCT_STATUS, SHOP_STATUS, ORDER_STATUS, REFUND_STATUS };