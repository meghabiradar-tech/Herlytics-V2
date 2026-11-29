
import { useCallback, useEffect, useState } from 'react'
import { getCycleInsights } from '../services/cycleService'
import { getSymptoms } from '../services/symptomService'
import AnalyticsCharts from './AnalyticsCharts'

type CycleInsightsData = {
    average_cycle_length?: number | null
    next_period_estimate?: string | null
    status?: string | null
    current_phase?: string | null
    current_cycle_day?: number | null
    message?: string | null
}

type SymptomEntry = {
    id: number
    symptom_name: string
    severity: string
    recorded_date: string
}

function Insights() {
    const [cycleData, setCycleData] = useState<CycleInsightsData | null>(null)
    const [symptoms, setSymptoms] = useState<SymptomEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const loadInsights = useCallback(async () => {
        setLoading(true)
        setErrorMessage(null)

        try {
            const [cycleResult, symptomResult] = await Promise.allSettled([
                getCycleInsights(),
                getSymptoms()
            ])

            if (cycleResult.status === 'fulfilled') {
                setCycleData(cycleResult.value)
            } else {
                setCycleData(null)
            }

            if (symptomResult.status === 'fulfilled') {
                setSymptoms(symptomResult.value)
            } else {
                setSymptoms([])
            }

            if (
                cycleResult.status === 'rejected' ||
                symptomResult.status === 'rejected'
            ) {
                setErrorMessage(
                    'Some insights could not be loaded. Please try refreshing.'
                )
            }
        } catch {
            setErrorMessage('Failed to load insights. Please try again.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        // Initial data fetch when the component mounts.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadInsights()
    }, [loadInsights])

    const symptomCounts = symptoms.reduce<Record<string, number>>(
        (counts, item) => {
            counts[item.symptom_name] =
                (counts[item.symptom_name] || 0) + 1
            return counts
        },
        {}
    )

    const sortedSymptoms = Object.entries(symptomCounts)
        .sort((a, b) => b[1] - a[1])

    if (loading) {
        return (
            <section className="calendar-section">
                <h2>Your Cycle Insights</h2>
                <p className="calendar-loading">Loading your insights...</p>
            </section>
        )
    }

    const hasEstimate = cycleData?.status === 'estimated'

    return (
        <section className="calendar-section">
            <h2>Your Cycle Insights</h2>
            <p>Understand your cycle patterns over time.</p>

            {errorMessage && (
                <p className="error-message">{errorMessage}</p>
            )}

            <button
                type="button"
                className="action-button"
                onClick={loadInsights}
                disabled={loading}
            >
                Refresh Insights
            </button>

            {/* Insight Summary Cards */}
            <div className="dashboard-cards">
                <div className="card">
                    <h3>Average Cycle Length</h3>
                    <h2>
                        {hasEstimate && cycleData?.average_cycle_length != null
                            ? `${cycleData.average_cycle_length} days`
                            : 'Building history'}
                    </h2>
                    {!hasEstimate && (
                        <p>Log more cycle starts to unlock this insight.</p>
                    )}
                </div>

                <div className="card">
                    <h3>Next Period Estimate</h3>
                    <h2>
                        {hasEstimate && cycleData?.next_period_estimate
                            ? cycleData.next_period_estimate
                            : 'Not enough data'}
                    </h2>
                    {!hasEstimate && (
                        <p>Estimates need a longer history.</p>
                    )}
                </div>

                <div className="card">
                    <h3>Tracking Status</h3>
                    <h2>
                        {hasEstimate
                            ? 'Insights available'
                            : cycleData?.status === 'review_data'
                                ? 'Review records'
                                : 'Building your history'}
                    </h2>
                </div>
            </div>

            {/* Cycle Information */}
            <div className="card" style={{ marginTop: '25px' }}>
                <h3>Cycle Information</h3>

                {hasEstimate ? (
                    <>
                        <p>
                            Cycle day:{' '}
                            {cycleData?.current_cycle_day ?? 'N/A'}
                        </p>
                        <p>
                            Estimated phase:{' '}
                            {cycleData?.current_phase ?? 'N/A'}
                        </p>
                    </>
                ) : (
                    <p>
                        Your insights will develop as you log more period start
                        dates. No estimates are shown until enough data is available.
                    </p>
                )}

                <p>
                    {cycleData?.message ||
                        'Log your period start dates to build your personal insights.'}
                </p>
            </div>

            {/* Symptom Patterns */}
            <div className="card" style={{ marginTop: '25px' }}>
                <h3>Symptom Patterns</h3>

                {sortedSymptoms.length === 0 ? (
                    <p>
                        No symptom records yet. Logged symptoms will appear here.
                    </p>
                ) : (
                    sortedSymptoms.map(([name, count]) => (
                        <p key={name}>
                            {name}: {count} {count === 1 ? 'entry' : 'entries'}
                        </p>
                    ))
                )}
            </div>

            {/* Analytics Charts */}
            <div style={{ marginTop: '25px' }}>
                <AnalyticsCharts />
            </div>

            {/* Disclaimer */}
            <p style={{ marginTop: '20px', fontSize: '13px' }}>
                Cycle estimates are educational approximations and may be inaccurate.
                They cannot confirm ovulation or predict fertility.
            </p>
        </section>
    )
}

export default Insights
