const { ObjectId } = require("mongodb");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REG_NUMBER_REGEX = /^[A-Za-z0-9][A-Za-z0-9/_-]{3,19}$/;
const PHONE_REGEX = /^\+?[\d\s()-]{7,20}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;


function toObjectId(value) {
  if (typeof value !== "string" || !/^[0-9a-fA-F]{24}$/.test(value)) {
    return null;
  }
  return new ObjectId(value);
}


function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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
