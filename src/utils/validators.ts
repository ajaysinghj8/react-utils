export const EMAIL_REGEX = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

/** Indian mobile numbers: optional leading 0, starting with 6/7/8/9, 10 digits total */
export const MOBILE_REGEX = /^[0]?[6789]\d{9}$/;

/** Indian 6-digit postal code */
export const PINCODE_REGEX = /^[0-9]{6}$/;

export const NUMBER_REGEX = /^[0-9]+$/;

/** Returns true if the value is a valid email address. */
export const isValidEmail = (value: string): boolean => EMAIL_REGEX.test(value);

/** Returns true if the value is a valid Indian mobile number. */
export const isValidMobile = (value: string): boolean => MOBILE_REGEX.test(value);

/** Returns true if the value is a valid Indian 6-digit pincode. */
export const isValidPincode = (value: string): boolean => PINCODE_REGEX.test(value);

/** Returns true if the value contains only digits. */
export const isNumeric = (value: string): boolean => NUMBER_REGEX.test(value);

/** Returns true if `str` is a valid absolute URL (uses the native URL constructor). */
export const isValidURL = (str: string): boolean => {
	try { return !!new URL(str); } catch { return false; }
};
