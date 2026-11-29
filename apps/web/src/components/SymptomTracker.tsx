
import { useEffect, useState } from 'react'
import { getSymptoms, addSymptom } from '../services/symptomService'

type SymptomEntry = {
    id: number
    symptom_name: string
    severity: string
    recorded_date: string
}

function SymptomTracker() {
    const [symptoms, setSymptoms] = useState<string[]>([])
    const [severity, setSeverity] = useState('Mild')
    const [history, setHistory] = useState<SymptomEntry[]>([])
    const [loading, setLoading] = useState(false)
    const [loadingHistory, setLoadingHistory] = useState(true)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    const symptomOptions = [
        'Cramps',
        'Headache',
        'Fatigue',
        'Bloating',
        'Nausea',
        'Mood Changes',
    ]

    useEffect(() => {
        async function loadSymptoms() {
            try {
                const data = await getSymptoms()
                setHistory(data)
            } catch (error) {
                setErrorMessage(
                    error instanceof Error ? error.message : 'Failed to load symptoms'
                )
            } finally {
                setLoadingHistory(false)
            }
        }

        loadSymptoms()
    }, [])

    function toggleSymptom(symptom: string) {
        setErrorMessage(null)
        setSuccessMessage(null)

        setSymptoms(previous =>
            previous.includes(symptom)
                ? previous.filter(item => item !== symptom)
                : [...previous, symptom]
        )
    }

    function getLocalDate() {
        const date = new Date()
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    }

    async function saveEntry() {
        if (symptoms.length === 0) {
            setErrorMessage('Please select at least one symptom.')
            setSuccessMessage(null)
            return
        }

        setLoading(true)
        setErrorMessage(null)
        setSuccessMessage(null)

        const recordedDate = getLocalDate()

        try {
            const results = await Promise.allSettled(
                symptoms.map(symptom =>
                    addSymptom({
                        symptom_name: symptom,
                        severity,
                        recorded_date: recordedDate,
                    })
                )
            )

            const successfulEntries = results
                .filter(
                    (result): result is PromiseFulfilledResult<SymptomEntry> =>
                        result.status === 'fulfilled'
                )
                .map(result => result.value)

            const failedCount = results.length - successfulEntries.length

            if (successfulEntries.length > 0) {
                setHistory(previous => [...successfulEntries, ...previous])
                setSymptoms([])
                setSeverity('Mild')
            }

            if (failedCount === 0) {
                setSuccessMessage('Symptoms saved successfully.')
            } else if (successfulEntries.length > 0) {
                setErrorMessage(
                    `${successfulEntries.length} symptom(s) saved, but ${failedCount} failed.`
                )
            } else {
                setErrorMessage('Failed to save symptoms. Please try again.')
            }
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Failed to save symptoms'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="calendar-section">
            <h2>Symptom Tracker</h2>
            <p>Select the symptoms you are experiencing today.</p>

            {errorMessage && (
                <p className="error-message">{errorMessage}</p>
            )}

            {successMessage && (
                <p className="success-message">{successMessage}</p>
            )}

            <div className="symptom-options">
                {symptomOptions.map(symptom => (
                    <button
                        key={symptom}
                        type="button"
                        className={symptoms.includes(symptom) ? 'symptom-selected' : ''}
                        onClick={() => toggleSymptom(symptom)}
                        disabled={loading}
                    >
                        {symptom}
                    </button>
                ))}
            </div>

            <h3>Severity</h3>

            <select
                value={severity}
                onChange={event => {
                    setSeverity(event.target.value)
                    setErrorMessage(null)
                    setSuccessMessage(null)
                }}
                disabled={loading}
            >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
            </select>

            <p>Selected: {symptoms.length} symptoms</p>

            <button
                type="button"
                className="symptom-save-button"
                onClick={saveEntry}
                disabled={loading || symptoms.length === 0}
            >
                {loading ? 'Saving...' : 'Save Symptoms'}
            </button>

            <div className="symptom-history">
                <h3>Symptom History</h3>

                {loadingHistory ? (
                    <p>Loading symptom history...</p>
                ) : history.length === 0 ? (
                    <p>No entries yet.</p>
                ) : (
                    history.map(entry => (
                        <div className="card" key={entry.id}>
                            <p>
                                {new Date(`${entry.recorded_date}T00:00:00`).toLocaleDateString(
                                    'en-IN',
                                    {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    }
                                )}
                            </p>
                            <p>{entry.symptom_name}</p>
                            <p>Severity: {entry.severity}</p>
                        </div>
                    ))
                )}
            </div>
        </section>
    )
}

export default SymptomTracker
