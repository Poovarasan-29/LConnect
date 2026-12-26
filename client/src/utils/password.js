export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 16;
export const PASSWORD_SPECIAL_CHARACTERS = "!@#$%^&*()_+-=[]{};':\"\\|,.<>/?`~";

export const passwordChecks = (password = '') => ({
  minLength: password.length >= PASSWORD_MIN_LENGTH,
  maxLength: password.length > 0 && password.length <= PASSWORD_MAX_LENGTH,
  letter: /[A-Za-z]/.test(password),
  number: /\d/.test(password),
  special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~]/.test(password),
  allowedCharacters: /^[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~]+$/.test(password),
});

export const getPasswordError = (password, requiredMessage = 'Password is required.') => {
  if (!password) return requiredMessage;
  const checks = passwordChecks(password);
  if (!checks.minLength || !checks.maxLength) return 'Password must be between 8 and 16 characters.';
  if (!checks.letter) return 'Password must include at least one alphabetic letter.';
  if (!checks.number) return 'Password must include at least one number.';
  if (!checks.special) return 'Password must include at least one allowed special character.';
  if (!checks.allowedCharacters) return 'Password contains unsupported characters or spaces.';
  return '';
};
