export type AuthState = {
  token?: string | null;
};

const STORAGE_KEY = 'discord-clone-token';
let memoryToken: string | null = null;

export function getAuthToken() {
  if (memoryToken) {
    return memoryToken;
  }
  if (typeof localStorage !== 'undefined') {
    memoryToken = localStorage.getItem(STORAGE_KEY);
  }
  return memoryToken;
}

export function setAuthToken(token: string) {
  memoryToken = token;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, token);
  }
}

export function clearAuthToken() {
  memoryToken = null;
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}
