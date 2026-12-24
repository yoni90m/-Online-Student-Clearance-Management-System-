/**
 * Shared frontend validation helpers mirroring backend ValidationHelper rules.
 */

export const DBU_ID_REGEX = /^DBU\d{6,8}$/;
export const PERSON_NAME_REGEX = /^[\p{L}][\p{L}\s'.-]{1,79}$/u;
export const PERSON_NAME_WITH_TITLE_REGEX = /^[\p{L}][\p{L}\s'./-]{1,149}$/u;
export const HAS_TWO_LETTERS_REGEX = /[\p{L}].*[\p{L}]/u;
export const LETTERS_ONLY_TEXT_REGEX = /^[\p{L}][\p{L}\s&().,'/-]{1,179}$/u;
export const TEXT_NAME_REGEX = /^[\p{L}0-9][\p{L}0-9\s&().,'/-]{1,179}$/u;
export const USERNAME_REGEX = /^(?=.*[A-Za-z])[A-Za-z0-9._-]{3,50}$/;
export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const PHONE_CHAR_REGEX = /^\+?[0-9\s()-]{9,20}$/;
export const CODE_REGEX = /^[A-Z0-9-]{2,60}$/;

export function normalizeDbuId(value) {
  return String(value || '').trim().toUpperCase();
}

export function validateDbuId(value, label = 'Student ID') {
  const id = normalizeDbuId(value);
  if (!id) return `${label} is required.`;
  if (!DBU_ID_REGEX.test(id)) {
    return `${label} must start with DBU followed by 6 to 8 digits (e.g., DBU1501580).`;
  }
  return null;
}

export function validatePersonName(value, label = 'Name', allowTitle = false) {
  const text = String(value || '').trim();
  if (!text) return `${label} is required.`;
  const regex = allowTitle ? PERSON_NAME_WITH_TITLE_REGEX : PERSON_NAME_REGEX;
  if (!regex.test(text) || !HAS_TWO_LETTERS_REGEX.test(text)) {
    return `${label} must contain alphabetic letters only (no numbers or invalid symbols).`;
  }
  return null;
}

export function validateLettersOnlyText(value, label = 'Name', minLen = 2, maxLen = 180) {
  const text = String(value || '').trim();
  if (text.length < minLen || text.length > maxLen) {
    return `${label} must be between ${minLen} and ${maxLen} characters.`;
  }
  if (!LETTERS_ONLY_TEXT_REGEX.test(text) || !HAS_TWO_LETTERS_REGEX.test(text)) {
    return `${label} must contain alphabetic letters only (numbers are not allowed).`;
  }
  return null;
}

export function validateTextName(value, label = 'Name', minLen = 2, maxLen = 180) {
  const text = String(value || '').trim();
  if (text.length < minLen || text.length > maxLen) {
    return `${label} must be between ${minLen} and ${maxLen} characters.`;
  }
  if (!TEXT_NAME_REGEX.test(text) || !HAS_TWO_LETTERS_REGEX.test(text)) {
    return `${label} must be a valid text string containing letters (not numbers or symbols only).`;
  }
  return null;
}

export function validateUsername(value) {
  const text = String(value || '').trim().toLowerCase();
  if (!USERNAME_REGEX.test(text)) {
    return "Username must be 3-50 characters, include letters, and use only letters, digits, '.', '_', or '-'.";
  }
  return null;
}

export function validateEmail(value) {
  const text = String(value || '').trim();
  if (!EMAIL_REGEX.test(text)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePhone(value) {
  const text = String(value || '').trim();
  const digits = text.replace(/\D/g, '');
  if (!PHONE_CHAR_REGEX.test(text) || digits.length < 9 || digits.length > 15) {
    return 'Phone number must contain 9 to 15 digits (e.g., +251 91 234 5678).';
  }
  return null;
}

export function validateCode(value, label = 'Code', maxLen = 16) {
  const code = String(value || '').trim().toUpperCase();
  if (code.length < 2 || code.length > maxLen || !CODE_REGEX.test(code)) {
    return `${label} must be 2-${maxLen} uppercase letters, digits, or hyphens.`;
  }
  return null;
}

export function validatePassword(value) {
  const pwd = String(value || '').trim();
  if (pwd.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return null;
}

export function collectErrors(rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, err]) => {
    if (err) errors[field] = err;
  });
  return { valid: Object.keys(errors).length === 0, errors };
}
