/**
 * Session management utilities
 */

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds
const SESSION_KEY = 'qr_system_session';
const REMEMBER_ME_KEY = 'qr_system_remember';

/**
 * Create a new session
 */
export const createSession = (user, rememberMe = false) => {
  const session = {
    user,
    loginTime: Date.now(),
    lastActivity: Date.now(),
    rememberMe
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

  if (rememberMe) {
    localStorage.setItem(REMEMBER_ME_KEY, JSON.stringify({
      userId: user.id,
      username: user.username
    }));
  }

  return session;
};

/**
 * Get current session
 */
export const getSession = () => {
  const sessionData = sessionStorage.getItem(SESSION_KEY);
  if (!sessionData) return null;

  try {
    const session = JSON.parse(sessionData);

    // Check if session has expired
    if (!session.rememberMe && Date.now() - session.lastActivity > SESSION_TIMEOUT) {
      clearSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Error parsing session:', error);
    return null;
  }
};

/**
 * Update session activity
 */
export const updateSessionActivity = () => {
  const session = getSession();
  if (!session) return null;

  session.lastActivity = Date.now();
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};

/**
 * Clear session
 */
export const clearSession = () => {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(REMEMBER_ME_KEY);
};

/**
 * Get remembered user
 */
export const getRememberedUser = () => {
  const remembered = localStorage.getItem(REMEMBER_ME_KEY);
  if (!remembered) return null;

  try {
    return JSON.parse(remembered);
  } catch (error) {
    console.error('Error parsing remembered user:', error);
    return null;
  }
};

/**
 * Check if session is about to expire (5 minutes warning)
 */
export const isSessionExpiringSoon = () => {
  const session = getSession();
  if (!session || session.rememberMe) return false;

  const timeRemaining = SESSION_TIMEOUT - (Date.now() - session.lastActivity);
  return timeRemaining < 5 * 60 * 1000 && timeRemaining > 0;
};

/**
 * Get session duration in minutes
 */
export const getSessionDuration = () => {
  const session = getSession();
  if (!session) return 0;

  return Math.floor((Date.now() - session.loginTime) / (60 * 1000));
};

/**
 * Extend session
 */
export const extendSession = () => {
  const session = getSession();
  if (!session) return null;

  session.lastActivity = Date.now();
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};
