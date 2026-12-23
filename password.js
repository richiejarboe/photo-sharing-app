const crypto = require("crypto");

// Generates an 8-byte salt and returns it along with the
// SHA-1 hash of the salt + password.
function makePasswordEntry(clearTextPassword) {
  const salt = crypto.randomBytes(8).toString("hex");
  const hash = crypto.createHash("sha1").update(salt + clearTextPassword).digest("hex");
  return { salt: salt, hash: hash };
}

// Re-hashes the cleartext password with the stored salt and compares it
// to the stored hash. Returns true if they match, false otherwise.
function doesPasswordMatch(hash, salt, clearTextPassword) {
  const rehash = crypto.createHash("sha1").update(salt + clearTextPassword).digest("hex");
  return rehash === hash;
}

module.exports = { makePasswordEntry: makePasswordEntry, doesPasswordMatch: doesPasswordMatch };
