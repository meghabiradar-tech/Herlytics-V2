
import { useEffect, useState } from 'react'
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
    BarChart,
    Bar,
} from 'recharts'
import { getCycles, type Cycle } from '../services/cycleService'
import { getSymptoms, type SymptomEntry } from '../services/symptomService'

function AnalyticsCharts() {
    const [cycles, setCycles] = useState<Cycle[]>([])
    const [symptoms, setSymptoms] = useState<SymptomEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    useEffect(() => {
        async function loadData() {
            const results = await Promise.allSettled([
                getCycles(),
                getSymptoms(),
            ])

            const failedRequests: string[] = []

            if (results[0].status === 'fulfilled') {
                setCycles(results[0].value)
            } else {
                failedRequests.push('cycle data')
            }

            if (results[1].status === 'fulfilled') {
                setSymptoms(results[1].value)
            } else {
                failedRequests.push('symptom data')
            }

            if (failedRequests.length > 0) {
                setErrorMessage(
                    `Unable to load ${failedRequests.join(' and ')}.`
                )
            }

            setLoading(false)
        }

        loadData()
    }, [])

    if (loading) {
        return (
            <div className="card analytics-card">
                <h3>Your Analytics</h3>
                <p>Loading your charts...</p>
            </div>
        )
    }

    // Convert a date string into a UTC day number
    function getDayNumber(dateString: string) {
        const dateParts = dateString.split('T')[0].split('-').map(Number)

        if (dateParts.length !== 3 || dateParts.some(Number.isNaN)) {
            return NaN
        }

        const [year, month, day] = dateParts

        return Date.UTC(year, month - 1, day) / (1000 * 60 * 60 * 24)
    }

    // Sort cycles from oldest to newest
    const sortedCycles = [...cycles].sort(
        (a, b) => getDayNumber(a.period_start) - getDayNumber(b.period_start)
    )

    // Calculate cycle lengths between consecutive start dates
    const cycleChartData = sortedCycles
        .slice(1)
        .map((cycle, index) => {
            const previousCycle = sortedCycles[index]

            const days =
                getDayNumber(cycle.period_start) -
                getDayNumber(previousCycle.period_start)

            const dateParts = cycle.period_start
                .split('T')[0]
                .split('-')
                .map(Number)

            const label = new Date(
                dateParts[0],
                dateParts[1] - 1,
                dateParts[2]
            ).toLocaleDateString('en', {
                month: 'short',
                day: 'numeric',
            })

            return {
                cycle: label,
                length: days,
            }
        })
        .filter(cycle => Number.isFinite(cycle.length) && cycle.length > 0)

    // Calculate average recorded cycle length
    const averageCycleLength =
        cycleChartData.length > 0
            ? Math.round(
                cycleChartData.reduce(
                    (total, cycle) => total + cycle.length,
                    0
                ) / cycleChartData.length
            )
            : 0

    // Count how often each symptom was recorded
    const symptomCounts = symptoms.reduce<Record<string, number>>(
        (counts, symptom) => {
            counts[symptom.symptom_name] =
                (counts[symptom.symptom_name] || 0) + 1
            return counts
        },
        {}
    )

    const symptomChartData = Object.entries(symptomCounts)
        .map(([name, count]) => ({
            name,
            count,
        }))
        .sort((a, b) => b.count - a.count)

    // Count symptom entries by severity
    const severityCounts = symptoms.reduce<Record<string, number>>(
        (counts, symptom) => {
            counts[symptom.severity] = (counts[symptom.severity] || 0) + 1
            return counts
        },
        {}
    )

    const severityChartData = ['Mild', 'Moderate', 'Severe'].map(severity => ({
        name: severity,
        count: severityCounts[severity] || 0,
    }))

    return (
        <div
            className="analytics-grid"
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
            }}
        >
            {errorMessage && (
                <div className="card analytics-card">
                    <p className="error-message">{errorMessage}</p>
                </div>
            )}

            {/* Cycle Length Chart */}
            <div className="card analytics-card">
                <h3>Cycle Length History</h3>
                <p>
                    Recorded cycle lengths over time
                    {cycleChartData.length > 0 &&
                        ` · Average ${averageCycleLength} days`}
                </p>

                {cycleChartData.length === 0 ? (
                    <p>
                        Record at least two period start dates to view this chart.
                    </p>
                ) : (
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={cycleChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="cycle" />
                            <YAxis
                                domain={['auto', 'auto']}
                                label={{
                                    value: 'Days',
                                    angle: -90,
                                    position: 'insideLeft',
                                }}
                            />
                            <Tooltip />
                            <ReferenceLine
                                y={averageCycleLength}
                                stroke="#b69acb"
                                strokeDasharray="5 5"
                                label={{
                                    value: `Avg. ${averageCycleLength} days`,
                                    position: 'insideTopRight',
                                    fill: '#9870b5',
                                    fontSize: 12,
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="length"
                                name="Cycle length"
                                stroke="#9870b5"
                                strokeWidth={3}
                                dot={{ r: 5 }}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Symptom Frequency Chart */}
            <div className="card analytics-card">
                <h3>Symptom Frequency</h3>
                <p>Number of times each symptom has been recorded</p>

                {symptomChartData.length === 0 ? (
                    <p>Log symptoms to see your chart.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={symptomChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar
                                dataKey="count"
                                name="Entries"
                                fill="#c49bd8"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Symptom Severity Chart */}
            <div className="card analytics-card">
                <h3>Symptom Severity Overview</h3>
                <p>Distribution of severity across your logged symptom entries</p>

                {symptoms.length === 0 ? (
                    <p>Log symptoms to see severity distribution.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={severityChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar
                                dataKey="count"
                                name="Entries"
                                fill="#d69baf"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    )
}

export default AnalyticsCharts
