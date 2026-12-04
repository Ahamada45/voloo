export const errorDetails = (err) =>
    [...new Set((err?.data?.errors ?? []).map((e) => e.message))].filter((m) => m !== err?.message);