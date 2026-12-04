require("module-alias/register");

const mongoose = require("mongoose");
const Address = require("@/models/address.model");
const AppError = require("@/utils/app.error");
const { normalizePhone } = require("@/utils/phone");
const { addressDTO } = require("@/utils/serialize");
const { MESSAGES } = require("@/constant/message");

const MAX_ADDRESSES = 3;
const A = MESSAGES.ADDRESS;

function fullPhone(phone, country) {
    const full = normalizePhone(phone, country);
    if (!full) throw new AppError(400, MESSAGES.AUTH.INVALID_PHONE);
    return full;
}

async function findMine(user, id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, A.NOT_FOUND);
    const doc = await Address.findOne({ _id: id, user: user._id });
    if (!doc) throw new AppError(404, A.NOT_FOUND);
    return doc;
}

const clearDefault = (user) => Address.updateMany({ user: user._id, isDefault: true }, { $set: { isDefault: false } });

// LISTE ADRESSE
async function listAddresses(user) {
    const docs = await Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }).lean();
    return docs.map(addressDTO);
}

// CREATE ADRESSE
async function createAddress(user, data) {
    const count = await Address.countDocuments({ user: user._id });
    if (count >= MAX_ADDRESSES) throw new AppError(400, A.LIMIT);

    const makeDefault = data.isDefault === true || count === 0;
    if (makeDefault) await clearDefault(user);

    const doc = await Address.create({
        ...data,
        phone: fullPhone(data.phone, data.country),
        user: user._id,
        isDefault: makeDefault,
    });
    return addressDTO(doc.toObject());
}

// EDIT ADRESSE
async function updateAddress(user, id, data) {
    const doc = await findMine(user, id);
    const { isDefault, phone, ...fields } = data;
    const country = fields.country ?? doc.country;

    Object.assign(doc, fields);
    if (phone !== undefined) doc.phone = fullPhone(phone, country);

    if (isDefault === true && !doc.isDefault) {
        await clearDefault(user);
        doc.isDefault = true;
    }
    await doc.save();
    return addressDTO(doc.toObject());
}

// ADRESSE PAR DEFAUT
async function setDefault(user, id) {
    const doc = await findMine(user, id);
    if (!doc.isDefault) {
        await clearDefault(user);
        doc.isDefault = true;
        await doc.save();
    }
    return addressDTO(doc.toObject());
}

// DELETE ADRESSE
async function deleteAddress(user, id) {
    const doc = await findMine(user, id);
    const wasDefault = doc.isDefault;
    await doc.deleteOne();
    if (wasDefault) {
        const next = await Address.findOne({ user: user._id }).sort({ createdAt: -1 });
        if (next) {
            next.isDefault = true;
            await next.save();
        }
    }
}

module.exports = { listAddresses, createAddress, updateAddress, setDefault, deleteAddress };