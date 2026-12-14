// Sizes in bytes
export const FILE_SIZES = {
  IMAGE: 5 * 1024 * 1024,   // 5 MB
  VIDEO: 50 * 1024 * 1024,   // 50 MB
  DOCUMENT: 10 * 1024 * 1024 // example extra type
};

export const FILE_MESSAGES = {
  IMAGE: `is too large. Maximum size allowed is ${FILE_SIZES.IMAGE / (1024 * 1024)}MB.`,
  VIDEO: ` is too large. Maximum size allowed is ${FILE_SIZES.VIDEO / (1024 * 1024)}MB.`,
  DOCUMENT: ` is too large. Maximum size allowed is ${FILE_SIZES.DOCUMENT / (1024 * 1024)}MB.`
};