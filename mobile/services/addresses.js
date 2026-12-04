import { API } from "@/services/api";

export const listAddresses = async () => (await API("/addresses")).addresses;
export const createAddress = async (data) => (await API("/addresses", { method: "POST", body: data })).address;
export const updateAddress = async (id, data) => (await API(`/addresses/${id}`, { method: "PATCH", body: data })).address;
export const setDefaultAddress = async (id) => (await API(`/addresses/${id}/default`, { method: "PATCH" })).address;
export const deleteAddress = (id) => API(`/addresses/${id}`, { method: "DELETE" });