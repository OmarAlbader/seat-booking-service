const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Postgres raises an error for a malformed uuid. We treat it as an unknown id. */
export const isUuid = (value: string): boolean => UUID.test(value);
