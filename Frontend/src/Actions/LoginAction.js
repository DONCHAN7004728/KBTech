import { apiRequest, clearAuthState, getAccessToken, saveTokens } from './api';

export const login = async (email, password, remember = true) => {
  try {
    const response = await apiRequest('/api/auth/login/', {
      method: 'POST',
      body: {
        email: email.trim().toLowerCase(),
        password
      },
    }, false);

    if (!saveTokens(response, remember)) {
      console.warn('Login successful but no tokens were returned.');
    }

    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const forgotPassword = async (email) => {
  return await apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: { email: email.trim().toLowerCase() }
  });
};

export const verifyResetOtp = async (email, otp) => {
  return await apiRequest('/api/auth/verify-reset-otp', {
    method: 'POST',
    body: {
      email: email.trim().toLowerCase(),
      otp: otp.trim()
    }
  });
};

export const resetPassword = async (reset_token, new_password) => {
  return await apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: { reset_token, new_password }
  });
};

export const getCurrentUser = async () => {
  const response = await apiRequest('/api/auth/me/');
  return response.user || response;
};

export const isAuthenticated = () => Boolean(getAccessToken());

export const logout = () => {
  // The local clear is immediate; the request invalidates the server session
  // when the network is available.
  apiRequest('/api/auth/logout/', { method: 'DELETE' }).catch(() => {});
  clearAuthState();
};
