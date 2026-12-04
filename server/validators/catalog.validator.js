const { z } = require("zod");

const listProductsQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(8),
    category: z.string().trim().toLowerCase().max(40).optional(),
    shop: z.string().trim().max(40).optional(),
    search: z.string().trim().max(60).optional(),
    ids: z.string().trim().max(1300).optional(),
});

module.exports = { listProductsQuery };