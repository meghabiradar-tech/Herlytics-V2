import { apiRequest } from './api'

export function getMyProfile() {
    return apiRequest('/users/me')
}

export function updateMyProfile(name: string) {
    return apiRequest('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name }),
    })
}

export function uploadProfilePicture(file: File) {
    const formData = new FormData()
    formData.append('file', file)

    return apiRequest('/users/me/profile-picture', {
        method: 'POST',
        body: formData,
    })
}

export function removeProfilePicture() {
    return apiRequest('/users/me/profile-picture', {
        method: 'DELETE',
    })
}