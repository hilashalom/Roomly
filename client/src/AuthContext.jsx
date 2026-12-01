// Keeps the logged-in user available to every component.
import { createContext, useContext, useEffect, useState } from 'react';
import { clearToken, getCurrentUser, getToken, saveToken } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check a saved token

  // On page load, restore the session if a token is saved in the browser
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  function login(token, loggedInUser) {
    saveToken(token);
    setUser(loggedInUser);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  // Used after the profile is edited, so the navbar shows the new name
  function updateUser(updatedUser) {
    setUser(updatedUser);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
