export function translateAuthError(message?: string | null): string {
  if (!message) return 'حدث خطأ غير متوقع، حاول مرة أخرى.';
  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('email not confirmed')) {
    return 'حسابك بانتظار التفعيل — اضغط على رابط التفعيل في رسالة البريد الإلكتروني أولاً.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'هذا البريد الإلكتروني مسجّل بالفعل — استخدم صفحة تسجيل الدخول.';
  }
  if (lower.includes('password should be at least')) {
    return 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.';
  }
  if (lower.includes('new password should be different') || lower.includes('same password')) {
    return 'كلمة المرور الجديدة يجب أن تكون مختلفة عن كلمة المرور الحالية.';
  }
  if (lower.includes('otp_expired') || lower.includes('expired') || lower.includes('invalid flow state')) {
    return 'انتهت صلاحية الرابط أو تم استخدامه مسبقاً — يمكنك طلب رابط جديد الآن.';
  }
  if (lower.includes('for security purposes, you can only request this after')) {
    const match = message.match(/(\d+)\s*second/i);
    const sec = match ? match[1] : '60';
    return `لأسباب أمنية، يرجى الانتظار ${sec} ثانية قبل إعادة إرسال الطلب.`;
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'تم إرسال عدة محاولات متتالية، انتظر قليلاً ثم أعد المحاولة.';
  }
  if (
    lower.includes('invalid email') ||
    lower.includes('unable to validate email') ||
    (lower.includes('email address') && lower.includes('is invalid'))
  ) {
    return 'عنوان البريد الإلكتروني غير صالح — يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (lower.includes('weak password')) {
    return 'كلمة المرور ضعيفة — استخدم 8 أحرف على الأقل تحتوي على حروف وأرقام.';
  }
  return `خطأ: ${message}`;
}

export interface PasswordStrength {
  level: 'weak' | 'medium' | 'strong';
  label: string;
  bars: 1 | 2 | 3;
}

export function evaluatePasswordStrength(pw: string): PasswordStrength | null {
  if (!pw) return null;
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 2) return { level: 'weak', label: 'ضعيفة', bars: 1 };
  if (score === 3) return { level: 'medium', label: 'متوسطة', bars: 2 };
  return { level: 'strong', label: 'قوية', bars: 3 };
}
