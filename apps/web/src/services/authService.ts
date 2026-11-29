
import { apiRequest } from './api'

type AuthResponse = {
    access_token: string
    token_type?: string
    message?: string
}

type MessageResponse = {
    message?: string
}

export async function registerUser(data: {
    name: string
    email: string
    password: string
}) {
    return apiRequest<MessageResponse>('/users/register', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

export async function loginUser(data: {
    email: string
    password: string
}) {
    const response = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
    })

    if (!response?.access_token || typeof response.access_token !== 'string') {
        throw new Error('Login failed: access token was not returned.')
    }

    sessionStorage.setItem('access_token', response.access_token)

    return response
}

export async function googleLoginUser(credential: string) {
    const response = await apiRequest<AuthResponse>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential }),
    })

    if (!response?.access_token || typeof response.access_token !== 'string') {
        throw new Error('Google login failed: access token was not returned.')
    }

    sessionStorage.setItem('access_token', response.access_token)

    return response
}

export function logoutUser() {
    sessionStorage.removeItem('access_token')
}

export async function forgotPassword(email: string) {
    return apiRequest<MessageResponse>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
    })
}

export async function resetPassword(data: {
    token: string
    new_password: string
}) {
    return apiRequest<MessageResponse>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

export async function verifyEmail(token: string) {
    return apiRequest<MessageResponse>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
    })
}

export async function resendVerification(email: string) {
    return apiRequest<MessageResponse>('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email }),
    })
}
