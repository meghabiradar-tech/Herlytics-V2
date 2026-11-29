type QuickActionsProps = {
    onNavigate: (section: string) => void
}

function QuickActions({ onNavigate }: QuickActionsProps) {
    return (
        <section className="quick-actions">
            <h2>Quick Actions</h2>

            <div className="action-grid">
                <button
                    className="action-card"
                    type="button"
                    onClick={() => onNavigate('Cycle Tracker')}
                >
                    <span>01</span>
                    <h3>Log Period</h3>
                    <p>Record your period dates.</p>
                </button>

                <button
                    className="action-card"
                    type="button"
                    onClick={() => onNavigate('Symptom Tracker')}
                >
                    <span>02</span>
                    <h3>Track Symptoms</h3>
                    <p>Record your daily symptoms.</p>
                </button>

                <button
                    className="action-card"
                    type="button"
                    onClick={() => onNavigate('Insights')}
                >
                    <span>03</span>
                    <h3>Explore Insights</h3>
                    <p>Understand your cycle patterns.</p>
                </button>
            </div>
        </section>
    )
}

export default QuickActions