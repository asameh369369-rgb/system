// ===== Validation Utilities =====

// Validate Egyptian phone number
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\s/g, "");
  return /^01[0125][0-9]{8}$/.test(cleaned);
}

// Validate email
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate Gmail specifically
export function isGmail(email: string): boolean {
  return /^[^\s@]+@gmail\.com$/i.test(email);
}

// Check if phone is unique among existing players
export function isPhoneUnique(phone: string, existingPhones: string[]): boolean {
  const cleaned = phone.replace(/\s/g, "");
  return !existingPhones.some((p) => p.replace(/\s/g, "") === cleaned);
}

// Check if email is unique among existing players
export function isEmailUnique(email: string, existingEmails: string[]): boolean {
  const cleaned = email.trim().toLowerCase();
  return !existingEmails.some((e) => e.trim().toLowerCase() === cleaned);
}

// Validate name (at least 2 characters, Arabic or English)
export function isValidName(name: string): boolean {
  return name.trim().length >= 2;
}

// Validate password (at least 6 characters)
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

// Validate subscription code format
export function isValidCode(code: string): boolean {
  return /^GYM-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(code.trim());
}

// Validate price (positive number)
export function isValidPrice(price: number): boolean {
  return price > 0 && Number.isFinite(price);
}

// Validate date (not in the past for start dates)
export function isValidFutureDate(dateStr: string): boolean {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

// Comprehensive validation result
export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

// Validate new player registration
export function validateNewPlayer(
  data: { name: string; phone: string; email: string },
  existingPhones: string[],
  existingEmails: string[]
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isValidName(data.name)) {
    errors.name = "الاسم لازم يكون حرفين على الأقل";
  }

  if (!data.phone.trim()) {
    errors.phone = "رقم الموبايل مطلوب";
  } else if (!isValidPhone(data.phone)) {
    errors.phone = "رقم موبايل مصري غير صحيح (لازم يبدأ بـ 010 أو 011 أو 012 أو 015)";
  } else if (!isPhoneUnique(data.phone, existingPhones)) {
    errors.phone = "رقم الموبايل ده مسجل قبل كده";
  }

  if (!data.email.trim()) {
    errors.email = "البريد الإلكتروني مطلوب";
  } else if (!isValidEmail(data.email)) {
    errors.email = "بريد إلكتروني غير صحيح";
  } else if (!isEmailUnique(data.email, existingEmails)) {
    errors.email = "الإيميل ده مسجل قبل كده";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

// Validate admin login
export function validateAdminLogin(username: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!username.trim()) {
    errors.username = "اسم المستخدم مطلوب";
  }

  if (!password) {
    errors.password = "كلمة المرور مطلوبة";
  } else if (!isValidPassword(password)) {
    errors.password = "كلمة المرور لازم تكون 6 حروف على الأقل";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

// Validate offer data
export function validateOffer(data: {
  title: string;
  desc: string;
  months: number;
  priceEGP: number;
  endsAt: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.title.trim()) {
    errors.title = "عنوان العرض مطلوب";
  }

  if (!data.desc.trim()) {
    errors.desc = "وصف العرض مطلوب";
  }

  if (data.months < 1) {
    errors.months = "المدة لازم تكون شهر على الأقل";
  }

  if (!isValidPrice(data.priceEGP)) {
    errors.priceEGP = "السعر لازم يكون رقم أكبر من صفر";
  }

  if (!data.endsAt) {
    errors.endsAt = "تاريخ النهاية مطلوب";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
