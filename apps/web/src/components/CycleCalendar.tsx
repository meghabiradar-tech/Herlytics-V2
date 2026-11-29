
import { useEffect, useState } from 'react'
import {
    getCycles,
    addCycle,
    updateCycle,
    deleteCycle,
} from '../services/cycleService'

type Cycle = {
    id: number
    period_start: string
    period_end: string | null
}

function CycleCalendar() {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [cycles, setCycles] = useState<Cycle[]>([])
    const [loading, setLoading] = useState(false)
    const [loadingCycles, setLoadingCycles] = useState(true)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    useEffect(() => {
        async function loadCycles() {
            try {
                const data = await getCycles()
                setCycles(data)
            } catch (error) {
                setErrorMessage(
                    error instanceof Error ? error.message : 'Failed to load cycles'
                )
            } finally {
                setLoadingCycles(false)
            }
        }

        loadCycles()
    }, [])

    const periodDates = cycles.map(cycle => cycle.period_start)

    const selectedCycle = cycles.find(
        cycle => cycle.period_start === selectedDate
    )

    const openCycles = cycles.filter(cycle => cycle.period_end === null)

    const openCycle = [...openCycles].sort(
        (a, b) => b.period_start.localeCompare(a.period_start)
    )[0]

    const isLoggingEnd = !!openCycle

    async function logPeriod() {
        if (!selectedDate) return

        setLoading(true)
        setErrorMessage(null)

        try {
            if (isLoggingEnd && openCycle) {
                if (selectedDate < openCycle.period_start) {
                    setErrorMessage('Period end date cannot be before its start date.')
                    return
                }

                await updateCycle(openCycle.id, {
                    period_end: selectedDate
                })

                setCycles(previous =>
                    previous.map(cycle =>
                        cycle.id === openCycle.id
                            ? { ...cycle, period_end: selectedDate }
                            : cycle
                    )
                )
            } else {
                if (periodDates.includes(selectedDate)) {
                    setErrorMessage('This period start date is already logged.')
                    return
                }

                const newCycle = await addCycle({
                    period_start: selectedDate
                })

                setCycles(previous => [...previous, newCycle])
            }

            setSelectedDate(null)
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Failed to save period'
            )
        } finally {
            setLoading(false)
        }
    }

    async function handleDeleteCycle(cycleId: number) {
        setLoading(true)
        setErrorMessage(null)

        try {
            await deleteCycle(cycleId)

            setCycles(previous =>
                previous.filter(cycle => cycle.id !== cycleId)
            )

            setSelectedDate(null)
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Failed to delete period record'
            )
        } finally {
            setLoading(false)
        }
    }

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDay = new Date(year, month, 1).getDay()
    const startingDay = (firstDay + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const loggedDaysThisMonth = periodDates.filter(date => {
        const [dateYear, dateMonth] = date.split('-').map(Number)
        return dateYear === year && dateMonth === month + 1
    }).length

    const days = [
        ...Array(startingDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
    ]

    const today = new Date()

    const monthName = currentDate.toLocaleString('default', {
        month: 'long',
        year: 'numeric'
    })

    function changeMonth(direction: number) {
        setCurrentDate(new Date(year, month + direction, 1))
    }

    const invalidEndDate =
        isLoggingEnd &&
        openCycle &&
        selectedDate !== null &&
        selectedDate < openCycle.period_start

    const alreadyLoggedStart =
        !isLoggingEnd &&
        selectedDate !== null &&
        periodDates.includes(selectedDate)

    return (
        <section className="calendar-section">
            <div className="calendar-header">
                <h2>Cycle Calendar</h2>

                <div className="calendar-navigation">
                    <button onClick={() => changeMonth(-1)}>←</button>
                    <span>{monthName}</span>
                    <button onClick={() => changeMonth(1)}>→</button>
                </div>
            </div>

            {errorMessage && (
                <p className="error-message">{errorMessage}</p>
            )}

            {loadingCycles ? (
                <p className="calendar-loading">
                    Loading your cycle data...
                </p>
            ) : (
                <div className="calendar-grid">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                        <div className="calendar-day-name" key={day}>
                            {day}
                        </div>
                    ))}

                    {days.map((day, index) => {
                        const isToday =
                            day !== null &&
                            day === today.getDate() &&
                            month === today.getMonth() &&
                            year === today.getFullYear()

                        const dateKey = day === null
                            ? null
                            : `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

                        return (
                            <button
                                key={index}
                                type="button"
                                disabled={day === null}
                                className={`calendar-date ${isToday ? 'today' : ''} ${selectedDate === dateKey ? 'selected' : ''} ${periodDates.includes(dateKey ?? '') ? 'period-day' : ''}`}
                                onClick={() => {
                                    if (dateKey) {
                                        setSelectedDate(dateKey)
                                        setErrorMessage(null)
                                    }
                                }}
                            >
                                {day}
                            </button>
                        )
                    })}
                </div>
            )}

            {selectedDate && (
                <>
                    <p className="selected-date">
                        Selected date: {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                            'en-IN',
                            {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            }
                        )}
                    </p>

                    {isLoggingEnd && openCycle && (
                        <p>
                            Your period started on{' '}
                            {new Date(`${openCycle.period_start}T00:00:00`).toLocaleDateString(
                                'en-IN',
                                {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                }
                            )}
                        </p>
                    )}

                    <button
                        type="button"
                        className="log-period-button"
                        onClick={logPeriod}
                        disabled={loading || invalidEndDate || alreadyLoggedStart}
                    >
                        {loading
                            ? 'Saving...'
                            : invalidEndDate
                                ? 'Choose a valid end date'
                                : alreadyLoggedStart
                                    ? 'Already Logged'
                                    : isLoggingEnd
                                        ? 'Log Period End'
                                        : 'Log Period Start'}
                    </button>

                    {selectedCycle && (
                        <button
                            type="button"
                            className="delete-period-button"
                            onClick={() => {
                                if (window.confirm('Are you sure you want to delete this period record?')) {
                                    handleDeleteCycle(selectedCycle.id)
                                }
                            }}
                            disabled={loading}
                        >
                            {loading ? 'Deleting...' : 'Delete Period'}
                        </button>
                    )}
                </>
            )}

            <div className="period-summary">
                <strong>{loggedDaysThisMonth}</strong>
                <span> period starts logged this month</span>
            </div>
        </section>
    )
}

export default CycleCalendar
