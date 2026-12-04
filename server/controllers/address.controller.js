require("module-alias/register");

const service = require("@/services/address.service");
const { MESSAGES } = require("@/constant/message");

const A = MESSAGES.ADDRESS;

const list = async (req, res) => res.json({ addresses: await service.listAddresses(req.user) });
const create = async (req, res) =>
    res.status(201).json({ message: A.SAVED, address: await service.createAddress(req.user, req.body) });
const update = async (req, res) =>
    res.json({ message: A.UPDATED, address: await service.updateAddress(req.user, req.params.id, req.body) });
const setDefault = async (req, res) =>
    res.json({ message: A.DEFAULT_SET, address: await service.setDefault(req.user, req.params.id) });
const remove = async (req, res) => {
    await service.deleteAddress(req.user, req.params.id);
    res.status(204).end();
};

module.exports = { list, create, update, setDefault, remove };