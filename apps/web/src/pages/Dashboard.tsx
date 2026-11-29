
import Profile from './Profile'
import { useState, useEffect } from 'react'

import {
    LayoutDashboard,
    CalendarDays,
    HeartPulse,
    ChartNoAxesCombined,
    BookOpen,
    Sparkles,
    ChevronLeft,
    Menu,
    UserRound,
    Settings,
    LogOut,
    Bell,
    ShieldCheck,
    Palette,
    Lock,
    ChevronRight
} from 'lucide-react'

import { getCycleInsights } from '../services/cycleService'
import CycleCalendar from '../components/CycleCalendar'
import QuickActions from '../components/QuickActions'
import SymptomTracker from '../components/SymptomTracker'
import Insights from '../components/Insights'
import HealthLibrary from '../components/HealthLibrary'
import HerAI from '../components/HerAI'

type DashboardProps = {
    onLogout: () => void
}

type CycleInsightsData = {
    average_cycle_length?: number | null
    next_period_estimate?: string | null
    current_phase?: string | null
    current_cycle_day?: number | null
    status?: string | null
    message?: string | null
}

function Dashboard({ onLogout }: DashboardProps) {
    const [activeSection, setActiveSection] = useState('Dashboard')
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [cycleInsights, setCycleInsights] = useState<CycleInsightsData | null>(null)

    const [periodReminders, setPeriodReminders] = useState(
        localStorage.getItem('herlytics_period_reminders') !== 'false'
    )

    const [wellnessReminders, setWellnessReminders] = useState(
        localStorage.getItem('herlytics_wellness_reminders') !== 'false'
    )

    useEffect(() => {
        async function loadCycleData() {
            try {
                const insightsData = await getCycleInsights()
                setCycleInsights(insightsData)
            } catch (error) {
                console.error('Failed to load cycle data:', error)
            }
        }

        loadCycleData()
    }, [])

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Cycle Tracker', icon: CalendarDays },
        { name: 'Symptom Tracker', icon: HeartPulse },
        { name: 'Insights', icon: ChartNoAxesCombined },
        { name: 'Health Library', icon: BookOpen },
        { name: 'Her AI', icon: Sparkles },
    ]

    return (
        <div className={`app-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
                <div className="sidebar-header">
                    {!sidebarCollapsed && <h2 className="logo">Herlytics</h2>}

                    <button
                        className="sidebar-toggle"
                        type="button"
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {sidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
                    </button>
                </div>

                <nav>
                    {!sidebarCollapsed && <p className="nav-label">MENU</p>}

                    {menuItems.map(({ name, icon: Icon }) => (
                        <button
                            key={name}
                            type="button"
                            className={`nav-item ${activeSection === name ? 'active' : ''}`}
                            onClick={() => setActiveSection(name)}
                            title={sidebarCollapsed ? name : ''}
                        >
                            <Icon size={19} />
                            {!sidebarCollapsed && <span>{name}</span>}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        type="button"
                        className={`nav-item ${activeSection === 'My Profile' ? 'active' : ''}`}
                        onClick={() => setActiveSection('My Profile')}
                        title={sidebarCollapsed ? 'My Profile' : ''}
                    >
                        <UserRound size={19} />
                        {!sidebarCollapsed && <span>My Profile</span>}
                    </button>

                    <button
                        type="button"
                        className={`nav-item ${activeSection === 'Settings' ? 'active' : ''}`}
                        onClick={() => setActiveSection('Settings')}
                        title={sidebarCollapsed ? 'Settings' : ''}
                    >
                        <Settings size={19} />
                        {!sidebarCollapsed && <span>Settings</span>}
                    </button>

                    <button
                        type="button"
                        className="nav-item logout-sidebar"
                        onClick={onLogout}
                        title={sidebarCollapsed ? 'Logout' : ''}
                    >
                        <LogOut size={19} />
                        {!sidebarCollapsed && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <h1 className="topbar-brand">Herlytics</h1>
                </header>

                {activeSection === 'Dashboard' ? (
                    <>
                        <section className="welcome-section">
                            <h1>Welcome to Herlytics</h1>
                            <p>Your cycle. Your health. Your insights.</p>
                        </section>

                        <section className="dashboard-cards">
                            <div className="card">
                                <h3>Cycle Overview</h3>

                                {cycleInsights?.average_cycle_length ? (
                                    <>
                                        <p>
                                            Average cycle: {cycleInsights.average_cycle_length} days
                                        </p>
                                        <p>
                                            Next period estimate: {cycleInsights.next_period_estimate}
                                        </p>
                                        <p>
                                            Current phase: {cycleInsights.current_phase}
                                        </p>
                                    </>
                                ) : (
                                    <p>Start tracking your cycle to see your insights.</p>
                                )}
                            </div>

                            <div className="card">
                                <h3>Today's Wellness</h3>
                                <p>Record how you feel and understand your patterns.</p>
                            </div>

                            <div className="card">
                                <h3>Her AI</h3>
                                <p>Your menstrual health education companion.</p>
                            </div>
                        </section>

                        <QuickActions onNavigate={setActiveSection} />
                        <CycleCalendar />
                    </>
                ) : activeSection === 'Cycle Tracker' ? (
                    <CycleCalendar />
                ) : activeSection === 'Symptom Tracker' ? (
                    <SymptomTracker />
                ) : activeSection === 'Insights' ? (
                    <Insights />
                ) : activeSection === 'Health Library' ? (
                    <HealthLibrary />
                ) : activeSection === 'Her AI' ? (
                    <HerAI />
                ) : activeSection === 'My Profile' ? (
                    <Profile />
                ) : activeSection === 'Settings' ? (
                    <section className="settings-page">

                        <div className="settings-intro">
                            <h1>Settings & Preferences</h1>
                            <p>Customize your Herlytics experience.</p>
                        </div>

                        {/* Appearance */}
                        <div className="settings-card">
                            <div className="settings-card-header">
                                <div className="settings-icon">
                                    <Palette size={20} />
                                </div>
                                <div>
                                    <h2>Appearance</h2>
                                    <p>Personalize how Herlytics looks.</p>
                                </div>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>Theme</strong>
                                    <p>Lavender theme</p>
                                </div>
                                <span className="settings-badge">Current</span>
                            </div>
                        </div>

                        {/* Notifications */}
                        <div className="settings-card">
                            <div className="settings-card-header">
                                <div className="settings-icon">
                                    <Bell size={20} />
                                </div>
                                <div>
                                    <h2>Notifications</h2>
                                    <p>Manage your reminder preferences.</p>
                                </div>
                            </div>

                            {/* Period reminders toggle */}
                            <div className="settings-row">
                                <div>
                                    <strong>Period reminders</strong>
                                    <p>Manage your period reminder preference.</p>
                                </div>

                                <button
                                    type="button"
                                    className={`settings-toggle ${periodReminders ? 'enabled' : ''}`}
                                    onClick={() => {
                                        const newValue = !periodReminders
                                        setPeriodReminders(newValue)
                                        localStorage.setItem(
                                            'herlytics_period_reminders',
                                            String(newValue)
                                        )
                                    }}
                                    aria-pressed={periodReminders}
                                >
                                    {periodReminders ? 'Enabled' : 'Disabled'}
                                </button>
                            </div>

                            {/* Wellness reminders toggle */}
                            <div className="settings-row">
                                <div>
                                    <strong>Wellness reminders</strong>
                                    <p>Manage your wellness tracking reminder preference.</p>
                                </div>

                                <button
                                    type="button"
                                    className={`settings-toggle ${wellnessReminders ? 'enabled' : ''}`}
                                    onClick={() => {
                                        const newValue = !wellnessReminders
                                        setWellnessReminders(newValue)
                                        localStorage.setItem(
                                            'herlytics_wellness_reminders',
                                            String(newValue)
                                        )
                                    }}
                                    aria-pressed={wellnessReminders}
                                >
                                    {wellnessReminders ? 'Enabled' : 'Disabled'}
                                </button>
                            </div>

                            <p className="settings-notice">
                                These are saved reminder preferences. Notifications are not delivered yet.
                            </p>
                        </div>

                        {/* Privacy */}
                        <div className="settings-card">
                            <div className="settings-card-header">
                                <div className="settings-icon">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <h2>Privacy</h2>
                                    <p>Your personal wellness information matters.</p>
                                </div>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>Health data</strong>
                                    <p>Your cycle and symptom records are associated with your account.</p>
                                </div>
                                <ShieldCheck size={18} className="settings-status-icon" />
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>Data control</strong>
                                    <p>Privacy and data management options.</p>
                                </div>
                                <span className="settings-badge">Coming soon</span>
                            </div>
                        </div>

                        {/* Account & Security */}
                        <div className="settings-card">
                            <div className="settings-card-header">
                                <div className="settings-icon">
                                    <Lock size={20} />
                                </div>
                                <div>
                                    <h2>Account & Security</h2>
                                    <p>Account access and security information.</p>
                                </div>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>Password</strong>
                                    <p>Your account is protected by password authentication.</p>
                                </div>
                                <span className="settings-badge">Active</span>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>Sign out</strong>
                                    <p>Sign out of your Herlytics account on this session.</p>
                                </div>
                                <button
                                    type="button"
                                    className="settings-action-button"
                                    onClick={onLogout}
                                >
                                    Logout <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="settings-footer">
                            <p>Herlytics</p>
                            <span>Your cycle. Your health. Your insights.</span>
                        </div>

                    </section>
                ) : (
                    <section className="welcome-section">
                        <h1>{activeSection}</h1>
                        <p>This section is coming soon.</p>
                    </section>
                )}
            </main>
        </div>
    )
}

export default Dashboard
