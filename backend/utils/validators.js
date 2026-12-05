const { ObjectId } = require("mongodb");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Allows e.g. BUS/1234/2024, CS-2024-001, A1234. 4-20 chars.
const REG_NUMBER_REGEX = /^[A-Za-z0-9][A-Za-z0-9/_-]{3,19}$/;
const PHONE_REGEX = /^\+?[\d\s()-]{7,20}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

// Accept only a 24-character hex string and return a real ObjectId (or null).
function toObjectId(value) {
  if (typeof value !== "string" || !/^[0-9a-fA-F]{24}$/.test(value)) {
    return null;
  }
  return new ObjectId(value);
}

// Trim strings safely; non-strings become empty strings.
function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Escape user input before using it inside a RegExp for search filters.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Convert a form value to a whole number, or return NaN.
function toInteger(value) {
  const number = Number(value);
  return Number.isInteger(number) ? number : NaN;
}

module.exports = {
  EMAIL_REGEX,
  REG_NUMBER_REGEX,
  PHONE_REGEX,
  TIME_REGEX,
  toObjectId,
  trim,
  escapeRegex,
  toInteger,
};
