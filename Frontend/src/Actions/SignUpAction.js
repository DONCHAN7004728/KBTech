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

// .............................. MailVerify ....................
