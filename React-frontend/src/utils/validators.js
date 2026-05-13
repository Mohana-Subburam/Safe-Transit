// src/utils/validators.js
// Frontend validation matching backend constraints exactly

export const validatePhone = (phone) => {
  if (!phone) return null;
  if (!/^[6-9][0-9]{9}$/.test(phone))
    return "Phone must be a valid 10-digit Indian number (starts with 6-9)";
  return null;
};

export const validateEmail = (email) => {
  if (!email) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Invalid email format";
  return null;
};

export const validatePassword = (password, required = true) => {
  if (!password && required) return "Password is required";
  if (password && password.length < 6)
    return "Password must be at least 6 characters";
  return null;
};

export const validateName = (name, min = 2, max = 100) => {
  if (!name?.trim()) return "Name is required";
  if (name.trim().length < min) return `Name must be at least ${min} characters`;
  if (name.trim().length > max) return `Name must not exceed ${max} characters`;
  return null;
};

export const validateBloodGroup = (bg) => {
  if (!bg?.trim()) return null; // optional
  if (!/^(A|B|AB|O)[+-]$/.test(bg.trim()))
    return "Blood group must be A+, A-, B+, B-, AB+, AB-, O+ or O-";
  return null;
};

export const validateAddress = (addr, min = 0, max = 300) => {
  if (!addr?.trim()) return null; // optional
  if (min > 0 && addr.trim().length < min)
    return `Address must be at least ${min} characters`;
  if (addr.trim().length > max)
    return `Address must not exceed ${max} characters`;
  return null;
};

export const validateRequired = (val, label = "This field") => {
  if (!val?.toString().trim()) return `${label} is required`;
  return null;
};

export const validateRange = (val, min, max, label = "Value") => {
  if (val === "" || val === null || val === undefined)
    return `${label} is required`;
  const n = Number(val);
  if (isNaN(n)) return `${label} must be a number`;
  if (n < min) return `${label} must be at least ${min}`;
  if (n > max) return `${label} must not exceed ${max}`;
  return null;
};

export const validatePositive = (val, label = "Value") => {
  if (val === "" || val === null || val === undefined)
    return `${label} is required`;
  if (isNaN(val) || Number(val) <= 0)
    return `${label} must be a positive number`;
  return null;
};

export const validateSize = (val, min, max, label) => {
  if (!val?.trim()) return `${label} is required`;
  if (val.trim().length < min) return `${label} must be at least ${min} characters`;
  if (val.trim().length > max) return `${label} must not exceed ${max} characters`;
  return null;
};

export const validatePastOrPresent = (dateStr, label = "Date") => {
  if (!dateStr) return `${label} is required`;
  if (new Date(dateStr) > new Date())
    return `${label} cannot be in the future`;
  return null;
};

// Collect non-null errors into { field: message }
export const collectErrors = (rules) => {
  const errs = {};
  Object.entries(rules).forEach(([field, msg]) => {
    if (msg) errs[field] = msg;
  });
  return errs;
};

export const hasErrors = (errObj) => Object.keys(errObj).length > 0;

// Parse backend error response from GlobalHandler
// Returns a display string from e.response?.data
export const parseBackendError = (e) => {
  const res = e.response?.data;
  if (!res) return "Operation failed. Please try again.";

  // Field-level errors in data object
  if (res.data && typeof res.data === "object" && !Array.isArray(res.data)) {
    const msgs = Object.entries(res.data)
      .map(([field, msg]) => `• ${msg}`)
      .join("\n");
    if (msgs) return msgs;
  }

  // Single message
  return res.message || "Operation failed. Please try again.";
};