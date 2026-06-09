const USER_ID_KEY = 'minecore_user_id';
const USER_NAME_KEY = 'minecore_user_name';

export function saveUserSession(userId: string, fullName?: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_ID_KEY, userId);
  if (fullName) localStorage.setItem(USER_NAME_KEY, fullName);
}

export function getUserId(): string {
  if (typeof window === 'undefined') return '00000000-0000-0000-0000-000000000000';
  return localStorage.getItem(USER_ID_KEY) ?? '00000000-0000-0000-0000-000000000000';
}

export function getUserName(): string {
  if (typeof window === 'undefined') return 'Operador';
  return localStorage.getItem(USER_NAME_KEY) ?? 'Operador';
}

export function clearUserSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_NAME_KEY);
}
