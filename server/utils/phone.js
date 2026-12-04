const { parsePhoneNumberFromString } = require("libphonenumber-js");

function normalizePhone(value, country = "MA") {
    const phone = parsePhoneNumberFromString(String(value).trim(), country);
    return phone?.isValid() ? phone.number : null;
}

module.exports = { normalizePhone };