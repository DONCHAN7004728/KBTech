import { apiRequest } from './api'

// .............................. Register ....................
export const register = async (name, email, password) => {
  try {
    return await apiRequest('/api/auth/signup/', {
      method: 'POST',
      body: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      },
    }, false)
  } catch (error) {
    console.error('Registration error:', error)
    throw error
  }
}

export const verifySignupOTP = async (email, otp) => {
  return await apiRequest('/api/auth/verify-signup-otp/', {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), otp: otp.trim() },
  }, false)
}
