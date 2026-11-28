
// Service d'auth séparé pour l'App 3 (CMS)
const CMS_AUTH_KEY = 'joyevents_cms_token';

// Compte unique pour l'App 3
const CMS_ADMIN = {
  username: 'superadmin',
  password: 'admin123456' // Mot de passe unique pour l'admin CMS
};

export const cmsLogin = (username: string, pass: string): boolean => {
  if (username === CMS_ADMIN.username && pass === CMS_ADMIN.password) {
    localStorage.setItem(CMS_AUTH_KEY, 'true');
    return true;
  }
  return false;
};

export const cmsLogout = (): void => {
  localStorage.removeItem(CMS_AUTH_KEY);
};

export const isCmsAuthenticated = (): boolean => {
  return localStorage.getItem(CMS_AUTH_KEY) === 'true';
};
