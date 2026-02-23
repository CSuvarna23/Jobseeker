import { Link, NavLink, Route, Routes } from 'react-router-dom'

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Saved', to: '/saved' },
  { label: 'Digest', to: '/digest' },
  { label: 'Settings', to: '/settings' },
  { label: 'Proof', to: '/proof' },
]

function Layout({ children }) {
  return (
    <div className="app-shell">
      <header className="top-nav-wrap">
        <nav className="top-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="page-content">{children}</main>
    </div>
  )
}

function LandingPage() {
  return (
    <section className="hero">
      <h1>Stop Missing The Right Jobs.</h1>
      <p className="subtext">Precision-matched job discovery delivered daily at 9AM.</p>
      <Link className="cta-button" to="/settings">
        Start Tracking
      </Link>
    </section>
  )
}

function SettingsPage() {
  return (
    <section className="panel">
      <h1>Settings</h1>
      <form className="placeholder-form">
        <label htmlFor="role-keywords">
          Role keywords
          <input id="role-keywords" type="text" placeholder="e.g. Frontend Developer, SDE" />
        </label>
        <label htmlFor="preferred-locations">
          Preferred locations
          <input id="preferred-locations" type="text" placeholder="e.g. Bengaluru, Hyderabad, Remote" />
        </label>
        <label htmlFor="mode-preference">
          Mode (Remote/Hybrid/Onsite)
          <input id="mode-preference" type="text" placeholder="Enter mode preference" />
        </label>
        <label htmlFor="experience-level">
          Experience level
          <input id="experience-level" type="text" placeholder="e.g. Fresher, 0-2 years" />
        </label>
      </form>
    </section>
  )
}

function DashboardPage() {
  return (
    <section className="panel empty-state">
      <h1>Dashboard</h1>
      <p>No jobs yet. In the next step, you will load a realistic dataset.</p>
    </section>
  )
}

function SavedPage() {
  return (
    <section className="panel empty-state">
      <h1>Saved</h1>
      <p>No saved jobs yet. Save opportunities to review them later.</p>
    </section>
  )
}

function DigestPage() {
  return (
    <section className="panel empty-state">
      <h1>Digest</h1>
      <p>Your daily digest will appear here once tracking starts.</p>
    </section>
  )
}

function ProofPage() {
  return (
    <section className="panel empty-state">
      <h1>Proof</h1>
      <p>Placeholder for artifact collection.</p>
    </section>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/digest" element={<DigestPage />} />
        <Route path="/proof" element={<ProofPage />} />
      </Routes>
    </Layout>
  )
}
