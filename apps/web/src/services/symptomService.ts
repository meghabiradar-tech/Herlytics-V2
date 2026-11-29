
import { apiRequest } from './api'

export type SymptomEntry = {
    id: number
    symptom_name: string
    severity: string
    recorded_date: string
}

export async function getSymptoms() {
    return apiRequest<SymptomEntry[]>('/symptoms/')
}

export async function addSymptom(data: {
    symptom_name: string
    severity: string
    recorded_date: string
}) {
    return apiRequest<SymptomEntry>('/symptoms/', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}
