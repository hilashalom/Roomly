// Input validation helpers. Each function returns an error message (string)
// or null when the input is valid.

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

function isText(value) {
  return typeof value === 'string';
}

function validateName(name) {
  if (!isText(name) || name.trim().length < 2 || name.trim().length > 100) {
    return 'Name must be between 2 and 100 characters.';
  }
  return null;
}

function validatePhone(phone) {
  if (!isText(phone) || !/^[0-9+\-\s]{7,20}$/.test(phone.trim())) {
    return 'Phone number must be 7-20 characters (digits, spaces, + or -).';
  }
  return null;
}

function validateProfile({ name, phone }) {
  return validateName(name) || validatePhone(phone);
}

function validateRegister({ name, email, phone, password }) {
  const nameError = validateName(name);
  if (nameError) return nameError;
  if (!isText(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 255) {
    return 'Please enter a valid email address.';
  }
  const phoneError = validatePhone(phone);
  if (phoneError) return phoneError;
  if (!isText(password) || password.length < 6 || password.length > 100) {
    return 'Password must be at least 6 characters.';
  }
  return null;
}

function validateLogin({ email, password }) {
  if (!isText(email) || !email.trim() || !isText(password) || !password) {
    return 'Please enter your email and password.';
  }
  return null;
}

function validateListing({ title, description, price, categoryId, itemCondition, city }) {
  if (!isText(title) || title.trim().length < 3 || title.trim().length > 120) {
    return 'Title must be between 3 and 120 characters.';
  }
  if (!isText(description) || description.trim().length < 10 || description.trim().length > 2000) {
    return 'Description must be between 10 and 2000 characters.';
  }
  const priceNumber = Number(price);
  if (price === '' || price === undefined || Number.isNaN(priceNumber) || priceNumber < 0 || priceNumber > 1000000) {
    return 'Price must be a number between 0 and 1,000,000.';
  }
  if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
    return 'Please choose a category.';
  }
  if (!CONDITIONS.includes(itemCondition)) {
    return 'Please choose the condition of the item.';
  }
  if (!isText(city) || city.trim().length < 2 || city.trim().length > 80) {
    return 'City must be between 2 and 80 characters.';
  }
  return null;
}

// Reads an optional price filter from the query string.
// Returns { value } (null when empty) or { error }.
function parsePriceFilter(raw, label) {
  if (raw === undefined || raw === '') return { value: null };
  const number = Number(raw);
  if (typeof raw !== 'string' || Number.isNaN(number) || number < 0 || number > 1000000) {
    return { error: `${label} must be a number between 0 and 1,000,000.` };
  }
  return { value: number };
}

module.exports = { validateRegister, validateLogin, validateProfile, validateListing, parsePriceFilter };
