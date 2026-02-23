import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { jobs } from './data/jobs'

const STORAGE_KEY = 'job-tracker-saved-ids'

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Saved', to: '/saved' },
  { label: 'Digest', to: '/digest' },
  { label: 'Settings', to: '/settings' },
  { label: 'Proof', to: '/proof' },
]

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter((value) => Number.isInteger(value))
  } catch {
    return []
  }
}

function postedLabel(days) {
  if (days === 0) {
    return 'Today'
  }

  if (days === 1) {
    return '1 day ago'
  }

  return `${days} days ago`
}

function extractLpaValue(range) {
  const matched = range.match(/(\d+)\s*–\s*(\d+)\s*LPA/)
  if (!matched) {
    return 0
  }

  return Number(matched[2])
}

function JobCard({ job, isSaved, onSaveToggle, onView }) {
  return (
    <article className="job-card">
      <div className="job-head">
        <div>
          <h3>{job.title}</h3>
          <p className="company-line">{job.company}</p>
        </div>
        <span className="source-badge">{job.source}</span>
      </div>

      <p className="job-meta">{job.location} | {job.mode}</p>
      <p className="job-meta">Experience: {job.experience}</p>
      <p className="job-meta">Salary: {job.salaryRange}</p>
      <p className="job-meta">Posted: {postedLabel(job.postedDaysAgo)}</p>

      <div className="job-actions">
        <button type="button" className="action-btn secondary" onClick={() => onView(job)}>
          View
        </button>
        <button type="button" className="action-btn secondary" onClick={() => onSaveToggle(job.id)}>
          {isSaved ? 'Unsave' : 'Save'}
        </button>
        <a className="action-btn primary" href={job.applyUrl} target="_blank" rel="noreferrer noopener">
          Apply
        </a>
      </div>
    </article>
  )
}

function JobModal({ job, onClose }) {
  if (!job) {
    return null
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Job details"
        onClick={(event) => event.stopPropagation()}
      >
        <h2>{job.title}</h2>
        <p className="company-line">{job.company} | {job.location}</p>
        <p className="modal-description">{job.description}</p>
        <div className="skill-list">
          {job.skills.map((skill) => (
            <span key={skill} className="skill-tag">
              {skill}
            </span>
          ))}
        </div>
        <button type="button" className="action-btn primary" onClick={onClose}>
          Close
        </button>
      </section>
    </div>
  )
}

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

function DashboardPage({ savedIds, onSaveToggle }) {
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('All')
  const [mode, setMode] = useState('All')
  const [experience, setExperience] = useState('All')
  const [source, setSource] = useState('All')
  const [sort, setSort] = useState('Latest')
  const [selectedJob, setSelectedJob] = useState(null)

  const locationOptions = useMemo(() => ['All', ...new Set(jobs.map((job) => job.location))], [])

  const filteredJobs = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()

    const next = jobs.filter((job) => {
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        job.title.toLowerCase().includes(normalizedKeyword) ||
        job.company.toLowerCase().includes(normalizedKeyword)

      const matchesLocation = location === 'All' || job.location === location
      const matchesMode = mode === 'All' || job.mode === mode
      const matchesExperience = experience === 'All' || job.experience === experience
      const matchesSource = source === 'All' || job.source === source

      return matchesKeyword && matchesLocation && matchesMode && matchesExperience && matchesSource
    })

    if (sort === 'Oldest') {
      return [...next].sort((a, b) => b.postedDaysAgo - a.postedDaysAgo)
    }

    if (sort === 'Salary High') {
      return [...next].sort((a, b) => extractLpaValue(b.salaryRange) - extractLpaValue(a.salaryRange))
    }

    return [...next].sort((a, b) => a.postedDaysAgo - b.postedDaysAgo)
  }, [keyword, location, mode, experience, source, sort])

  return (
    <section className="panel dashboard-panel">
      <h1>Dashboard</h1>

      <section className="filter-bar" aria-label="Filters">
        <label className="filter-field" htmlFor="keyword-filter">
          <span>Keyword</span>
          <input
            id="keyword-filter"
            type="text"
            placeholder="Search by title or company"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </label>
        <label className="filter-field" htmlFor="location-filter">
          <span>Location</span>
          <select id="location-filter" value={location} onChange={(event) => setLocation(event.target.value)}>
            {locationOptions.map((option) => (
              <option key={option} value={option}>
                {option === 'All' ? 'All locations' : option}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field" htmlFor="mode-filter">
          <span>Mode</span>
          <select id="mode-filter" value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="All">All modes</option>
            <option>Remote</option>
            <option>Hybrid</option>
            <option>Onsite</option>
          </select>
        </label>
        <label className="filter-field" htmlFor="experience-filter">
          <span>Experience</span>
          <select id="experience-filter" value={experience} onChange={(event) => setExperience(event.target.value)}>
            <option value="All">All experience</option>
            <option>Fresher</option>
            <option>0-1</option>
            <option>1-3</option>
            <option>3-5</option>
          </select>
        </label>
        <label className="filter-field" htmlFor="source-filter">
          <span>Source</span>
          <select id="source-filter" value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="All">All sources</option>
            <option>LinkedIn</option>
            <option>Naukri</option>
            <option>Indeed</option>
          </select>
        </label>
        <label className="filter-field" htmlFor="sort-filter">
          <span>Sort</span>
          <select id="sort-filter" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option>Latest</option>
            <option>Oldest</option>
            <option>Salary High</option>
          </select>
        </label>
      </section>

      <section className="jobs-grid">
        {filteredJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isSaved={savedIds.includes(job.id)}
            onSaveToggle={onSaveToggle}
            onView={setSelectedJob}
          />
        ))}
      </section>

      {filteredJobs.length === 0 ? (
        <section className="empty-state-inline">
          <p>No jobs match these filters yet. Try broadening the search criteria.</p>
        </section>
      ) : null}

      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </section>
  )
}

function SavedPage({ savedIds, onSaveToggle }) {
  const [selectedJob, setSelectedJob] = useState(null)

  const savedJobs = useMemo(() => {
    const savedSet = new Set(savedIds)
    return jobs.filter((job) => savedSet.has(job.id)).sort((a, b) => a.postedDaysAgo - b.postedDaysAgo)
  }, [savedIds])

  if (savedJobs.length === 0) {
    return (
      <section className="panel empty-state">
        <h1>Saved</h1>
        <p>No saved jobs yet. Save jobs from Dashboard to track opportunities here.</p>
      </section>
    )
  }

  return (
    <section className="panel dashboard-panel">
      <h1>Saved</h1>
      <section className="jobs-grid">
        {savedJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isSaved
            onSaveToggle={onSaveToggle}
            onView={setSelectedJob}
          />
        ))}
      </section>
      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </section>
  )
}

function DigestPage() {
  return (
    <section className="panel empty-state">
      <h1>Digest</h1>
      <p>Your daily digest will appear here once the digest workflow is implemented.</p>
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
  const [savedIds, setSavedIds] = useState(() => loadSavedIds())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds))
  }, [savedIds])

  function handleSaveToggle(id) {
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((value) => value !== id)
      }

      return [...prev, id]
    })
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage savedIds={savedIds} onSaveToggle={handleSaveToggle} />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/saved" element={<SavedPage savedIds={savedIds} onSaveToggle={handleSaveToggle} />} />
        <Route path="/digest" element={<DigestPage />} />
        <Route path="/proof" element={<ProofPage />} />
      </Routes>
    </Layout>
  )
}
