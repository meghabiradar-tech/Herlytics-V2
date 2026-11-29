
import { apiRequest } from './api'

export type Cycle = {
    id: number
    period_start: string
    period_end: string | null
}

export type CycleInsightsResponse = {
    average_cycle_length?: number | null
    next_period_estimate?: string | null
    current_phase?: string | null
    current_cycle_day?: number | null
    status?: string | null
    message?: string | null
}

type DeleteCycleResponse = {
    message?: string
}

export async function getCycles() {
    return apiRequest<Cycle[]>('/cycles/')
}

export async function addCycle(data: {
    period_start: string
    period_end?: string
}) {
    return apiRequest<Cycle>('/cycles/', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

export async function getCycleInsights() {
    return apiRequest<CycleInsightsResponse>('/insights/cycle')
}

export async function updateCycle(
    cycleId: number,
    data: { period_end: string }
) {
    if (!Number.isInteger(cycleId) || cycleId <= 0) {
        throw new Error('Invalid cycle ID.')
    }

    return apiRequest<Cycle>(`/cycles/${cycleId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    })
}

export async function deleteCycle(cycleId: number) {
    if (!Number.isInteger(cycleId) || cycleId <= 0) {
        throw new Error('Invalid cycle ID.')
    }

    return apiRequest<DeleteCycleResponse>(`/cycles/${cycleId}`, {
        method: 'DELETE',
    })
}
