
const AUTH_KEY = 'joyevents_auth_user'; // Changé pour stocker le username
const USERS_KEY = 'joyevents_users';

export interface User {
  username: string;
  password: string; 
}

// Récupérer les utilisateurs
const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

// Sauvegarder un utilisateur
const saveUser = (user: User) => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const login = (username: string, pass: string): boolean => {
  const users = getUsers();
  // Vérifie si l'utilisateur existe dans la base locale
  const user = users.find(u => u.username === username && u.password === pass);
  
  // Pour la démo, on accepte aussi le compte "demo" par défaut
  if (user || (username === 'demo' && pass === 'demo')) {
    localStorage.setItem(AUTH_KEY, username); // On stocke le Username
    return true;
  }
  return false;
};

export const signup = (username: string, pass: string): { success: boolean; message: string } => {
  const users = getUsers();
  if (users.find(u => u.username === username)) {
    return { success: false, message: "Cet utilisateur existe déjà." };
  }
  
  saveUser({ username, password: pass });
  return { success: true, message: "Compte créé avec succès !" };
};

export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem(AUTH_KEY) !== null;
};

// Nouvelle fonction pour savoir QUI est connecté
export const getCurrentUser = (): string | null => {
  return localStorage.getItem(AUTH_KEY);
};
