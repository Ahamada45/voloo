export const fieldErrors = (err) =>
    Object.fromEntries((err?.data?.errors ?? []).map((e) => [e.field, e.message]));