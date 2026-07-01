export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const isStrongPassword = (pw) => pw?.length >= 8;
export const isValidUrl = (url) => { try { new URL(url); return true; } catch { return false; } };
