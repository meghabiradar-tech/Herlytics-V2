const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

type ApiErrorItem = {
    msg?: string
}

type ApiErrorResponse = {
    detail?: string | ApiErrorItem[]
    message?: string
}

export async function apiRequest<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = sessionStorage.getItem('access_token')

    const isFormData = options.body instanceof FormData

    const headers = new Headers(options.headers)

    if (!isFormData) {
        headers.set('Content-Type', 'application/json')
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    })

    let data: unknown = null

    if (response.status !== 204) {
        try {
            data = await response.json()
        } catch {
            data = null
        }
    }

    if (!response.ok) {
        let message = 'Something went wrong'

        const errorData = data as ApiErrorResponse | null

        if (typeof errorData?.detail === 'string') {
            message = errorData.detail
        } else if (Array.isArray(errorData?.detail)) {
            message = errorData.detail
                .map((item) => item.msg || 'Invalid input')
                .join(', ')
        } else if (typeof errorData?.message === 'string') {
            message = errorData.message
        }

        throw new Error(message)
    }

    return data as T
}
