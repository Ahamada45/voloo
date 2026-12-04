require("module-alias/register");
const mongoose = require("mongoose");
const User = require("@/models/user.model");
const Shop = require("@/models/shop.model");
const Order = require("@/models/order.model");
const CourierInvite = require("@/models/courierInvite.model");
const AppError = require("@/utils/app.error");
const { vendorParcelDTO } = require("@/utils/serialize");
const { ROLES } = require("@/constant/roles");
const { ORDER_STATUS: OS } = require("@/constant/status");
const { INVITE_STATUS: IS } = require("@/constant/courier");
const { MESSAGES } = require("@/constant/message");
const { freshCode } = require("@/utils/deliveryCode");

const K = MESSAGES.COURIER;
const O = MESSAGES.ORDER;
const same = (a, b) => String(a) === String(b);

const personDTO = (u) => ({ id: String(u._id), name: u.name, phone: u.phone });
const inviteDTO = (i, u) => ({ id: String(i._id), name: u.name, phone: u.phone, createdAt: i.createdAt });

async function myShop(user) {
    const shop = await Shop.findOne({ owner: user._id }).select("_id name").lean();
    if (!shop) throw new AppError(400, MESSAGES.CATALOG.NO_SHOP);
    return shop;
}

// ---------- VENDEUR ----------
async function listCouriers(user) {
    const shop = await myShop(user);
    const [couriers, invites] = await Promise.all([
        User.find({ role: ROLES.DELIVERY, courierOf: shop._id }).select("name phone").lean(),
        CourierInvite.find({ shop: shop._id, status: IS.PENDING }).populate("user", "name phone").lean(),
    ]);
    return { couriers: couriers.map(personDTO), invites: invites.map((i) => inviteDTO(i, i.user)) };
}

async function inviteCourier(user, { phone }) {
    const shop = await myShop(user);

    const target = await User.findOne({ phone });
    if (!target) throw new AppError(404, K.NO_ACCOUNT);
    if (![ROLES.USER, ROLES.DELIVERY].includes(target.role)) throw new AppError(409, K.CANNOT);
    if (target.courierOf.some((id) => same(id, shop._id))) throw new AppError(409, K.ALREADY);

    try {
        const invite = await CourierInvite.create({ shop: shop._id, user: target._id });
        return inviteDTO(invite, target);
    } catch (err) {
        if (err.code === 11000) throw new AppError(409, K.PENDING);
        throw err;
    }
}

async function revokeInvite(user, id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, K.NOT_FOUND);
    const shop = await myShop(user);
    const invite = await CourierInvite.findOneAndUpdate(
        { _id: id, shop: shop._id, status: IS.PENDING },
        { $set: { status: IS.REVOKED } }
    ).lean();
    if (!invite) throw new AppError(404, K.NOT_FOUND);
}

async function removeCourier(user, courierId) {
    if (!mongoose.isValidObjectId(courierId)) throw new AppError(404, K.NOT_FOUND);
    const shop = await myShop(user);

    const courier = await User.findOne({ _id: courierId, role: ROLES.DELIVERY, courierOf: shop._id }).lean();
    if (!courier) throw new AppError(404, K.NOT_FOUND);

    const inTransit = await Order.exists({
        subOrders: { $elemMatch: { shop: shop._id, courier: courier._id, status: OS.SHIPPED } },
    });
    if (inTransit) throw new AppError(409, K.IN_TRANSIT);

    // ses colis pas encore partis redeviennent libres
    const open = [OS.CONFIRMED, OS.PREPARING];
    await Order.updateMany(
        { subOrders: { $elemMatch: { shop: shop._id, courier: courier._id, status: { $in: open } } } },
        { $set: { "subOrders.$[s].courier": null, "subOrders.$[s].courierAssignedAt": null } },
        { arrayFilters: [{ "s.shop": shop._id, "s.courier": courier._id, "s.status": { $in: open } }] }
    );

    const remaining = courier.courierOf.filter((id) => !same(id, shop._id));
    await User.updateOne(
        { _id: courier._id },
        { $pull: { courierOf: shop._id }, ...(remaining.length === 0 && { $set: { role: ROLES.USER } }) }
    );
}

async function assignCourier(user, parcelId, courierId) {
    if (!mongoose.isValidObjectId(parcelId)) throw new AppError(404, O.PARCEL_NOT_FOUND);
    const shop = await myShop(user);

    if (courierId && !(await User.exists({ _id: courierId, role: ROLES.DELIVERY, courierOf: shop._id }))) {
        throw new AppError(404, K.NOT_FOUND);
    }

    // on peut changer de livreur avant le départ ; retirer le livreur n'est possible qu'avant le départ
    const statuses = courierId ? [OS.CONFIRMED, OS.PREPARING, OS.SHIPPED] : [OS.CONFIRMED, OS.PREPARING];
    const updated = await Order.findOneAndUpdate(
        { subOrders: { $elemMatch: { _id: parcelId, shop: shop._id, status: { $in: statuses } } } },
        {
            $set: {
                "subOrders.$.courier": courierId ?? null,
                "subOrders.$.courierAssignedAt": courierId ? new Date() : null,
            },
        },
        { returnDocument: "after" }
    ).lean();
    if (!updated) throw new AppError(409, O.BAD_TRANSITION);

    let result = updated;
    const sub = updated.subOrders.find((s) => same(s._id, parcelId));

    // COLIS DÉJÀ PARTI : le livreur a besoin d'un code pour confirmer la remise.
    // La condition "deliveryCode.value: null" garantit qu'un seul code est créé et qu'un code existant est conservé.
    if (courierId && sub.status === OS.SHIPPED && !sub.deliveryCode?.value) {
        const withCode = await Order.findOneAndUpdate(
            { subOrders: { $elemMatch: { _id: parcelId, shop: shop._id, status: OS.SHIPPED, "deliveryCode.value": null } } },
            { $set: { "subOrders.$.deliveryCode": freshCode() } },
            { returnDocument: "after" }
        ).lean();
        if (withCode) result = withCode;
    }

    return vendorParcelDTO(result, result.subOrders.find((s) => same(s._id, parcelId)));
}

// ---------- FUTUR LIVREUR ----------
async function listMyInvites(user) {
    const invites = await CourierInvite.find({ user: user._id, status: IS.PENDING })
        .populate("shop", "name")
        .sort({ createdAt: -1 })
        .lean();
    return invites.map((i) => ({
        id: String(i._id),
        shop: { id: String(i.shop._id), name: i.shop.name },
        createdAt: i.createdAt,
    }));
}

async function respondToInvite(user, id, accept) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, K.NOT_FOUND);

    const invite = await CourierInvite.findOneAndUpdate(
        { _id: id, user: user._id, status: IS.PENDING },
        { $set: { status: accept ? IS.ACCEPTED : IS.DECLINED } }
    ).lean();
    if (!invite) throw new AppError(404, K.NOT_FOUND);

    if (accept) {
        await User.updateOne({ _id: user._id }, { $addToSet: { courierOf: invite.shop }, $set: { role: ROLES.DELIVERY } });
    }
}

module.exports = {
    listCouriers, inviteCourier,
    revokeInvite, removeCourier,
    assignCourier, listMyInvites,
    respondToInvite
};