/**
 * Form validation utilities with real-time feedback
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  if (!email) return { valid: false, message: 'Email is required' };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate username
 */
export const validateUsername = (username, existingUsernames = []) => {
  if (!username) {
    return { valid: false, message: 'Username is required' };
  }

  if (username.length < 3) {
    return { valid: false, message: 'Username must be at least 3 characters' };
  }

  if (username.length > 20) {
    return { valid: false, message: 'Username must be less than 20 characters' };
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { valid: false, message: 'Username can only contain letters, numbers, and underscores' };
  }

  if (existingUsernames.includes(username.toLowerCase())) {
    return { valid: false, message: 'Username already exists' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required', strength: 0 };
  }

  let strength = 0;
  const feedback = [];

  // Length check
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters', strength: 0 };
  }
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;

  // Complexity checks
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;

  // Strength messages
  const strengthLevels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const strengthColors = ['text-red-600', 'text-orange-600', 'text-yellow-600', 'text-green-600', 'text-green-700'];

  return {
    valid: true,
    message: '',
    strength: Math.min(strength, 5),
    strengthLabel: strengthLevels[Math.min(strength - 1, 4)],
    strengthColor: strengthColors[Math.min(strength - 1, 4)]
  };
};

/**
 * Validate item number
 */
export const validateItemNumber = (number, existingNumbers = [], currentItemNumber = null) => {
  if (!number) {
    return { valid: false, message: 'Number is required' };
  }

  if (number.length < 1) {
    return { valid: false, message: 'Number cannot be empty' };
  }

  if (currentItemNumber !== number && existingNumbers.includes(number)) {
    return { valid: false, message: 'Number already exists' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate item name
 */
export const validateItemName = (name) => {
  if (!name) {
    return { valid: false, message: 'Name is required' };
  }

  if (name.length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters' };
  }

  if (name.length > 50) {
    return { valid: false, message: 'Name must be less than 50 characters' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate numeric input
 */
export const validateNumber = (value, min = 0, max = Infinity, fieldName = 'Value') => {
  if (value === '' || value === null || value === undefined) {
    return { valid: false, message: `${fieldName} is required` };
  }

  const num = Number(value);

  if (isNaN(num)) {
    return { valid: false, message: `${fieldName} must be a number` };
  }

  if (num < min) {
    return { valid: false, message: `${fieldName} must be at least ${min}` };
  }

  if (num > max) {
    return { valid: false, message: `${fieldName} must be at most ${max}` };
  }

  return { valid: true, message: '' };
};

/**
 * Validate date
 */
export const validateDate = (date, allowFuture = false) => {
  if (!date) {
    return { valid: false, message: 'Date is required' };
  }

  const dateObj = new Date(date);

  if (isNaN(dateObj.getTime())) {
    return { valid: false, message: 'Invalid date format' };
  }

  if (!allowFuture && dateObj > new Date()) {
    return { valid: false, message: 'Date cannot be in the future' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate work hours
 */
export const validateWorkHours = (hours) => {
  const validation = validateNumber(hours, 0, 24, 'Hours');

  if (!validation.valid) return validation;

  if (hours > 16) {
    return { valid: true, message: '', warning: 'Are you sure? This seems like a very long shift.' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate tipper loads
 */
export const validateTipperLoads = (loads) => {
  const validation = validateNumber(loads, 1, 100, 'Loads');

  if (!validation.valid) return validation;

  if (loads > 50) {
    return { valid: true, message: '', warning: 'Are you sure? This is an unusually high number of loads.' };
  }

  return { valid: true, message: '' };
};

/**
 * Get validation class for input
 */
export const getValidationClass = (validation, touched) => {
  if (!touched) return '';
  if (!validation) return '';

  return validation.valid
    ? 'border-green-500 focus:ring-green-500'
    : 'border-red-500 focus:ring-red-500';
};
