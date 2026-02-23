import { memo, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { jobs } from './data/jobs'

const SAVED_STORAGE_KEY = 'job-tracker-saved-ids'
const PREFERENCES_STORAGE_KEY = 'jobTrackerPreferences'
const STATUS_STORAGE_KEY = 'jobTrackerStatus'
const STATUS_UPDATES_STORAGE_KEY = 'jobTrackerStatusUpdates'
const TEST_CHECKLIST_STORAGE_KEY = 'jobTrackerTestChecklist'
const PROOF_STORAGE_KEY = 'jobTrackerProofLinks'

const defaultPreferences = {
  roleKeywords: '',
  preferredLocations: [],
  preferredMode: [],
  experienceLevel: '',
  skills: '',
  minMatchScore: 40,
}

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Saved', to: '/saved' },
  { label: 'Digest', to: '/digest' },
  { label: 'Settings', to: '/settings' },
  { label: 'Proof', to: '/proof' },
]

const statusOptions = ['Not Applied', 'Applied', 'Rejected', 'Selected']
const stepSummary = [
  'Step 1: Design System',
  'Step 2: App Skeleton',
  'Step 3: Data Engine',
  'Step 4: Preferences & Matching',
  'Step 5: Digest Engine',
  'Step 6: Status Tracking',
  'Step 7: Test Checklist',
  'Step 8: Proof & Submission',
]

const testChecklistItems = [
  {
    id: 'preferences_persist',
    label: 'Preferences persist after refresh',
    howToTest: 'Save settings, refresh /settings, and confirm values stay prefilled.',
  },
  {
    id: 'match_score',
    label: 'Match score calculates correctly',
    howToTest: 'Change preferences and confirm job match badges change deterministically.',
  },
  {
    id: 'toggle_matches',
    label: '"Show only matches" toggle works',
    howToTest: 'Enable toggle and verify only jobs above threshold remain.',
  },
  {
    id: 'save_job_persist',
    label: 'Save job persists after refresh',
    howToTest: 'Save a job, refresh, and verify it appears in /saved.',
  },
  {
    id: 'apply_new_tab',
    label: 'Apply opens in new tab',
    howToTest: 'Click Apply and confirm dashboard tab remains open.',
  },
  {
    id: 'status_persist',
    label: 'Status update persists after refresh',
    howToTest: 'Set status to Applied, refresh, and verify badge remains.',
  },
  {
    id: 'status_filter',
    label: 'Status filter works correctly',
    howToTest: 'Filter by Rejected and verify only rejected jobs show.',
  },
  {
    id: 'digest_top10',
    label: 'Digest generates top 10 by score',
    howToTest: 'Generate digest and verify ordered list length is at most 10.',
  },
  {
    id: 'digest_persist_day',
    label: 'Digest persists for the day',
    howToTest: 'Generate digest, refresh, and confirm same digest is loaded.',
  },
  {
    id: 'no_console_errors',
    label: 'No console errors on main pages',
    howToTest: 'Open browser console and navigate dashboard/settings/digest.',
  },
]

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY)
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

function loadPreferences() {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY)
    if (!raw) {
      return defaultPreferences
    }

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return defaultPreferences
    }

    return {
      roleKeywords: typeof parsed.roleKeywords === 'string' ? parsed.roleKeywords : '',
      preferredLocations: Array.isArray(parsed.preferredLocations) ? parsed.preferredLocations : [],
      preferredMode: Array.isArray(parsed.preferredMode) ? parsed.preferredMode : [],
      experienceLevel: typeof parsed.experienceLevel === 'string' ? parsed.experienceLevel : '',
      skills: typeof parsed.skills === 'string' ? parsed.skills : '',
      minMatchScore:
        typeof parsed.minMatchScore === 'number' && parsed.minMatchScore >= 0 && parsed.minMatchScore <= 100
          ? parsed.minMatchScore
          : 40,
    }
  } catch {
    return defaultPreferences
  }
}

function loadStatusMap() {
  try {
    const raw = localStorage.getItem(STATUS_STORAGE_KEY)
    if (!raw) {
      return {}
    }

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return {}
    }

    return parsed
  } catch {
    return {}
  }
}

function loadStatusUpdates() {
  try {
    const raw = localStorage.getItem(STATUS_UPDATES_STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
  } catch {
    return []
  }
}

function loadTestChecklist() {
  try {
    const raw = localStorage.getItem(TEST_CHECKLIST_STORAGE_KEY)
    const defaults = Object.fromEntries(testChecklistItems.map((item) => [item.id, false]))
    if (!raw) {
      return defaults
    }

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return defaults
    }

    return {
      ...defaults,
      ...parsed,
    }
  } catch {
    return Object.fromEntries(testChecklistItems.map((item) => [item.id, false]))
  }
}

function loadProofLinks() {
  try {
    const raw = localStorage.getItem(PROOF_STORAGE_KEY)
    const defaults = {
      lovableLink: '',
      githubLink: '',
      deployedLink: '',
    }

    if (!raw) {
      return defaults
    }

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return defaults
    }

    return {
      lovableLink: typeof parsed.lovableLink === 'string' ? parsed.lovableLink : '',
      githubLink: typeof parsed.githubLink === 'string' ? parsed.githubLink : '',
      deployedLink: typeof parsed.deployedLink === 'string' ? parsed.deployedLink : '',
    }
  } catch {
    return {
      lovableLink: '',
      githubLink: '',
      deployedLink: '',
    }
  }
}

function splitCsv(value) {
  return value
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

function hasUserPreferences(preferences) {
  return (
    preferences.roleKeywords.trim() !== '' ||
    preferences.preferredLocations.length > 0 ||
    preferences.preferredMode.length > 0 ||
    preferences.experienceLevel !== '' ||
    preferences.skills.trim() !== ''
  )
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

function getJobStatus(statusMap, jobId) {
  return statusMap[jobId] || 'Not Applied'
}

function extractSalaryValue(range) {
  const lpaMatch = range.match(/(\d+)\s*–\s*(\d+)\s*LPA/i)
  if (lpaMatch) {
    return Number(lpaMatch[2])
  }

  const monthlyMatch = range.match(/₹\s*(\d+)k\s*–\s*₹\s*(\d+)k\/month/i)
  if (monthlyMatch) {
    return Number(monthlyMatch[2]) / 10
  }

  return 0
}

function todayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function digestStorageKey(dateString) {
  return `jobTrackerDigest_${dateString}`
}

function loadTodayDigest() {
  const dateString = todayDateString()
  const key = digestStorageKey(dateString)
  const raw = localStorage.getItem(key)

  if (!raw) {
    return {
      date: dateString,
      jobs: [],
      isGenerated: false,
      statusMessage: '',
    }
  }

  try {
    const parsed = JSON.parse(raw)
    if (parsed && Array.isArray(parsed.jobs)) {
      return {
        date: parsed.date ?? dateString,
        jobs: parsed.jobs,
        isGenerated: true,
        statusMessage: 'Loaded existing digest for today.',
      }
    }
  } catch {
    // Ignore parse failures and return empty digest state.
  }

  return {
    date: dateString,
    jobs: [],
    isGenerated: false,
    statusMessage: '',
  }
}

function formatDigestText(digestJobs, dateString) {
  const lines = [
    'Top 10 Jobs For You - 9AM Digest',
    `Date: ${dateString}`,
    '',
  ]

  digestJobs.forEach((job, index) => {
    lines.push(
      `${index + 1}. ${job.title} | ${job.company}`,
      `   Location: ${job.location} | Experience: ${job.experience} | Match: ${job.matchScore}%`,
      `   Apply: ${job.applyUrl}`,
      '',
    )
  })

  lines.push('This digest was generated based on your preferences.')
  return lines.join('\n')
}

function isValidUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function computeMatchScore(job, preferences) {
  const roleKeywords = splitCsv(preferences.roleKeywords)
  const userSkills = splitCsv(preferences.skills)
  const preferredLocations = new Set(preferences.preferredLocations)
  const preferredModes = new Set(preferences.preferredMode)

  let score = 0

  if (roleKeywords.some((keyword) => job.title.toLowerCase().includes(keyword))) {
    score += 25
  }

  if (roleKeywords.some((keyword) => job.description.toLowerCase().includes(keyword))) {
    score += 15
  }

  if (preferredLocations.has(job.location)) {
    score += 15
  }

  if (preferredModes.has(job.mode)) {
    score += 10
  }

  if (preferences.experienceLevel && job.experience === preferences.experienceLevel) {
    score += 10
  }

  if (job.skills.some((skill) => userSkills.includes(skill.toLowerCase()))) {
    score += 15
  }

  if (job.postedDaysAgo <= 2) {
    score += 5
  }

  if (job.source === 'LinkedIn') {
    score += 5
  }

  return Math.min(100, score)
}

function scoreClass(score) {
  if (score >= 80) {
    return 'score-high'
  }

  if (score >= 60) {
    return 'score-amber'
  }

  if (score >= 40) {
    return 'score-neutral'
  }

  return 'score-low'
}

function jobStatusBadgeClass(status) {
  if (status === 'Applied') {
    return 'job-status-applied'
  }

  if (status === 'Rejected') {
    return 'job-status-rejected'
  }

  if (status === 'Selected') {
    return 'job-status-selected'
  }

  return 'job-status-neutral'
}

const JobCard = memo(function JobCard({ job, matchScore, isSaved, status, onSaveToggle, onView, onStatusChange }) {
  return (
    <article className="job-card">
      <div className="job-head">
        <div>
          <h3>{job.title}</h3>
          <p className="company-line">{job.company}</p>
        </div>
        <div className="badge-stack">
          <span className="source-badge">{job.source}</span>
          <span className={`match-badge ${scoreClass(matchScore)}`}>{matchScore}% Match</span>
          <span className={`status-badge ${jobStatusBadgeClass(status)}`}>{status}</span>
        </div>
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

      <div className="status-group" role="group" aria-label="Application status">
        {statusOptions.map((option) => (
          <button
            key={option}
            type="button"
            className={option === status ? 'status-btn active' : 'status-btn'}
            onClick={() => onStatusChange(job.id, option)}
          >
            {option}
          </button>
        ))}
      </div>
    </article>
  )
})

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

function SettingsPage({ preferences, onSave }) {
  const [form, setForm] = useState(preferences)
  const [saveMessage, setSaveMessage] = useState(
    hasUserPreferences(preferences) ? 'Loaded saved preferences.' : '',
  )

  const locationOptions = useMemo(() => [...new Set(jobs.map((job) => job.location))], [])

  function handleSubmit(event) {
    event.preventDefault()
    onSave(form)
    setSaveMessage('Preferences saved successfully.')
  }

  return (
    <section className="panel">
      <h1>Settings</h1>
      <form className="placeholder-form" onSubmit={handleSubmit}>
        <label htmlFor="role-keywords">
          Role keywords
          <input
            id="role-keywords"
            type="text"
            value={form.roleKeywords}
            onChange={(event) => setForm((prev) => ({ ...prev, roleKeywords: event.target.value }))}
            placeholder="e.g. React Developer, Backend, SDE"
          />
        </label>

        <label htmlFor="preferred-locations">
          Preferred locations
          <select
            id="preferred-locations"
            multiple
            value={form.preferredLocations}
            onChange={(event) => {
              const values = Array.from(event.target.selectedOptions, (option) => option.value)
              setForm((prev) => ({ ...prev, preferredLocations: values }))
            }}
          >
            {locationOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="checkbox-group">
          <legend>Preferred mode</legend>
          {['Remote', 'Hybrid', 'Onsite'].map((mode) => (
            <label key={mode} className="inline-check" htmlFor={`mode-${mode}`}>
              <input
                id={`mode-${mode}`}
                type="checkbox"
                checked={form.preferredMode.includes(mode)}
                onChange={(event) => {
                  setForm((prev) => {
                    if (event.target.checked) {
                      return { ...prev, preferredMode: [...prev.preferredMode, mode] }
                    }

                    return { ...prev, preferredMode: prev.preferredMode.filter((value) => value !== mode) }
                  })
                }}
              />
              <span>{mode}</span>
            </label>
          ))}
        </fieldset>

        <label htmlFor="experience-level">
          Experience level
          <select
            id="experience-level"
            value={form.experienceLevel}
            onChange={(event) => setForm((prev) => ({ ...prev, experienceLevel: event.target.value }))}
          >
            <option value="">Select experience</option>
            <option>Fresher</option>
            <option>0-1</option>
            <option>1-3</option>
            <option>3-5</option>
          </select>
        </label>

        <label htmlFor="skills-input">
          Skills
          <input
            id="skills-input"
            type="text"
            value={form.skills}
            onChange={(event) => setForm((prev) => ({ ...prev, skills: event.target.value }))}
            placeholder="e.g. React, SQL, Java"
          />
        </label>

        <label htmlFor="min-match-score">
          Minimum match score ({form.minMatchScore})
          <input
            id="min-match-score"
            type="range"
            min="0"
            max="100"
            value={form.minMatchScore}
            onChange={(event) => setForm((prev) => ({ ...prev, minMatchScore: Number(event.target.value) }))}
          />
        </label>

        <button type="submit" className="action-btn primary settings-save-btn">
          Save Preferences
        </button>

        {saveMessage ? <p className="status-text">{saveMessage}</p> : null}
      </form>
    </section>
  )
}

function DashboardPage({ savedIds, onSaveToggle, preferences, jobStatusMap, onStatusChange }) {
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('All')
  const [mode, setMode] = useState('All')
  const [experience, setExperience] = useState('All')
  const [source, setSource] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sort, setSort] = useState('Latest')
  const [showOnlyMatches, setShowOnlyMatches] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)

  const locationOptions = useMemo(() => ['All', ...new Set(jobs.map((job) => job.location))], [])

  const hasPreferences = useMemo(() => hasUserPreferences(preferences), [preferences])

  const scoredJobs = useMemo(() => {
    return jobs.map((job) => ({
      ...job,
      matchScore: computeMatchScore(job, preferences),
    }))
  }, [preferences])

  const filteredJobs = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()

    const next = scoredJobs.filter((job) => {
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        job.title.toLowerCase().includes(normalizedKeyword) ||
        job.company.toLowerCase().includes(normalizedKeyword)

      const matchesLocation = location === 'All' || job.location === location
      const matchesMode = mode === 'All' || job.mode === mode
      const matchesExperience = experience === 'All' || job.experience === experience
      const matchesSource = source === 'All' || job.source === source
      const matchesStatus = statusFilter === 'All' || getJobStatus(jobStatusMap, job.id) === statusFilter
      const matchesThreshold = !showOnlyMatches || job.matchScore >= preferences.minMatchScore

      return (
        matchesKeyword &&
        matchesLocation &&
        matchesMode &&
        matchesExperience &&
        matchesSource &&
        matchesStatus &&
        matchesThreshold
      )
    })

    if (sort === 'Match Score') {
      return [...next].sort((a, b) => b.matchScore - a.matchScore)
    }

    if (sort === 'Salary') {
      return [...next].sort((a, b) => extractSalaryValue(b.salaryRange) - extractSalaryValue(a.salaryRange))
    }

    return [...next].sort((a, b) => a.postedDaysAgo - b.postedDaysAgo)
  }, [
    keyword,
    location,
    mode,
    experience,
    source,
    statusFilter,
    sort,
    showOnlyMatches,
    scoredJobs,
    preferences.minMatchScore,
    jobStatusMap,
  ])

  return (
    <section className="panel dashboard-panel">
      <h1>Dashboard</h1>

      {!hasPreferences ? (
        <section className="info-banner">
          <p>Set your preferences to activate intelligent matching.</p>
        </section>
      ) : null}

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
            <option>Match Score</option>
            <option>Salary</option>
          </select>
        </label>
        <label className="filter-field" htmlFor="status-filter">
          <span>Status</span>
          <select id="status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All</option>
            {statusOptions.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </label>
      </section>

      <label className="inline-check toggle-row" htmlFor="show-only-matches">
        <input
          id="show-only-matches"
          type="checkbox"
          checked={showOnlyMatches}
          onChange={(event) => setShowOnlyMatches(event.target.checked)}
        />
        <span>Show only jobs above my threshold</span>
      </label>

      <section className="jobs-grid">
        {filteredJobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            matchScore={job.matchScore}
            isSaved={savedIds.includes(job.id)}
            status={getJobStatus(jobStatusMap, job.id)}
            onSaveToggle={onSaveToggle}
            onView={setSelectedJob}
            onStatusChange={onStatusChange}
          />
        ))}
      </section>

      {filteredJobs.length === 0 ? (
        <section className="empty-state-inline">
          <p>No roles match your criteria. Adjust filters or lower threshold.</p>
        </section>
      ) : null}

      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </section>
  )
}

function SavedPage({ savedIds, onSaveToggle, preferences, jobStatusMap, onStatusChange }) {
  const [selectedJob, setSelectedJob] = useState(null)

  const savedJobs = useMemo(() => {
    const savedSet = new Set(savedIds)

    return jobs
      .filter((job) => savedSet.has(job.id))
      .map((job) => ({ ...job, matchScore: computeMatchScore(job, preferences) }))
      .sort((a, b) => a.postedDaysAgo - b.postedDaysAgo)
  }, [savedIds, preferences])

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
            matchScore={job.matchScore}
            isSaved
            status={getJobStatus(jobStatusMap, job.id)}
            onSaveToggle={onSaveToggle}
            onView={setSelectedJob}
            onStatusChange={onStatusChange}
          />
        ))}
      </section>
      <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </section>
  )
}

function DigestPage({ preferences, statusUpdates }) {
  const [digestState, setDigestState] = useState(() => loadTodayDigest())

  const hasPreferences = useMemo(() => hasUserPreferences(preferences), [preferences])

  const scoredJobs = useMemo(() => {
    return jobs.map((job) => ({ ...job, matchScore: computeMatchScore(job, preferences) }))
  }, [preferences])

  const { date: digestDate, jobs: digestJobs, isGenerated, statusMessage } = digestState
  const recentStatusUpdates = useMemo(() => {
    const recent = [...statusUpdates].slice(-8).reverse()
    return recent.map((entry) => {
      const job = jobs.find((item) => item.id === entry.jobId)
      return {
        ...entry,
        title: job?.title ?? 'Unknown Role',
        company: job?.company ?? 'Unknown Company',
      }
    })
  }, [statusUpdates])

  function generateDigest() {
    const dateString = todayDateString()
    const key = digestStorageKey(dateString)
    const existing = localStorage.getItem(key)

    if (existing) {
      try {
        const parsed = JSON.parse(existing)
        if (parsed && Array.isArray(parsed.jobs)) {
          setDigestState({
            date: parsed.date ?? dateString,
            jobs: parsed.jobs,
            isGenerated: true,
            statusMessage: 'Loaded existing digest for today.',
          })
          return
        }
      } catch {
        // Continue and regenerate if stored data is invalid.
      }
    }

    const personalized = scoredJobs
      .filter((job) => job.matchScore >= preferences.minMatchScore)
      .sort((a, b) => {
        if (b.matchScore !== a.matchScore) {
          return b.matchScore - a.matchScore
        }

        return a.postedDaysAgo - b.postedDaysAgo
      })
      .slice(0, 10)

    setDigestState({
      date: dateString,
      jobs: personalized,
      isGenerated: true,
      statusMessage: 'Digest generated and saved for today.',
    })

    localStorage.setItem(
      key,
      JSON.stringify({
        date: dateString,
        jobs: personalized,
      }),
    )
  }

  function copyDigest() {
    const text = formatDigestText(digestJobs, digestDate)
    navigator.clipboard.writeText(text).then(
      () => setDigestState((prev) => ({ ...prev, statusMessage: 'Digest copied to clipboard.' })),
      () => setDigestState((prev) => ({ ...prev, statusMessage: 'Could not copy digest. Try again.' })),
    )
  }

  function createEmailDraft() {
    const subject = encodeURIComponent('My 9AM Job Digest')
    const body = encodeURIComponent(formatDigestText(digestJobs, digestDate))
    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  if (!hasPreferences) {
    return (
      <section className="panel empty-state">
        <h1>Digest</h1>
        <p>Set preferences to generate a personalized digest.</p>
        <p className="demo-note">Demo Mode: Daily 9AM trigger simulated manually.</p>
      </section>
    )
  }

  return (
    <section className="panel digest-panel">
      <h1>Digest</h1>
      <div className="digest-actions">
        <button type="button" className="action-btn primary" onClick={generateDigest}>
          Generate Today's 9AM Digest (Simulated)
        </button>
        {digestJobs.length > 0 ? (
          <>
            <button type="button" className="action-btn secondary" onClick={copyDigest}>
              Copy Digest to Clipboard
            </button>
            <button type="button" className="action-btn secondary" onClick={createEmailDraft}>
              Create Email Draft
            </button>
          </>
        ) : null}
      </div>

      <p className="demo-note">Demo Mode: Daily 9AM trigger simulated manually.</p>
      {statusMessage ? <p className="status-text">{statusMessage}</p> : null}

      {isGenerated && digestJobs.length === 0 ? (
        <section className="empty-state-inline">
          <p>No matching roles today. Check again tomorrow.</p>
        </section>
      ) : null}

      {digestJobs.length > 0 ? (
        <section className="digest-mail-card">
          <header className="digest-header">
            <h2>Top 10 Jobs For You - 9AM Digest</h2>
            <p>{digestDate}</p>
          </header>
          <div className="digest-list">
            {digestJobs.map((job) => (
              <article key={job.id} className="digest-item">
                <div>
                  <h3>{job.title}</h3>
                  <p>{job.company}</p>
                  <p>{job.location}</p>
                  <p>Experience: {job.experience}</p>
                  <p>Match Score: {job.matchScore}%</p>
                </div>
                <a className="action-btn primary" href={job.applyUrl} target="_blank" rel="noreferrer noopener">
                  Apply
                </a>
              </article>
            ))}
          </div>
          <footer className="digest-footer">
            <p>This digest was generated based on your preferences.</p>
          </footer>
        </section>
      ) : null}

      <section className="digest-updates">
        <h2>Recent Status Updates</h2>
        {recentStatusUpdates.length === 0 ? (
          <p>No recent status updates.</p>
        ) : (
          <div className="digest-updates-list">
            {recentStatusUpdates.map((entry) => (
              <article key={`${entry.jobId}-${entry.changedAt}`} className="digest-update-item">
                <p>
                  <strong>{entry.title}</strong> | {entry.company}
                </p>
                <p>Status: {entry.status}</p>
                <p>Date changed: {entry.changedAt}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

function ProofPage() {
  return (
    <section className="panel empty-state">
      <h1>Proof</h1>
      <p>Placeholder for artifact collection.</p>
      <p>
        QA checklist: <Link to="/jt/07-test">/jt/07-test</Link>
      </p>
      <p>
        Final proof: <Link to="/jt/proof">/jt/proof</Link>
      </p>
    </section>
  )
}

function TestChecklistPage({ checklistStatus, onToggle, onReset }) {
  const testsPassed = useMemo(() => {
    return testChecklistItems.filter((item) => checklistStatus[item.id]).length
  }, [checklistStatus])

  return (
    <section className="panel">
      <h1>Built-In Test Checklist</h1>
      <p className="summary-text">Tests Passed: {testsPassed} / {testChecklistItems.length}</p>
      {testsPassed < testChecklistItems.length ? (
        <p className="warning-text">Resolve all issues before shipping.</p>
      ) : null}

      <div className="checklist-wrap">
        {testChecklistItems.map((item) => (
          <label key={item.id} className="checklist-item" htmlFor={item.id}>
            <span className="checklist-left">
              <input
                id={item.id}
                type="checkbox"
                checked={Boolean(checklistStatus[item.id])}
                onChange={(event) => onToggle(item.id, event.target.checked)}
              />
              <span>{item.label}</span>
            </span>
            <span className="tooltip" title={item.howToTest} aria-label={item.howToTest}>
              How to test
            </span>
          </label>
        ))}
      </div>

      <button type="button" className="action-btn secondary settings-save-btn" onClick={onReset}>
        Reset Test Status
      </button>
    </section>
  )
}

function ShipPage({ allTestsPassed }) {
  if (!allTestsPassed) {
    return (
      <section className="panel empty-state">
        <h1>Shipping Locked</h1>
        <p>Complete all checklist tests at /jt/07-test before shipping.</p>
      </section>
    )
  }

  return (
    <section className="panel empty-state">
      <h1>Ship Ready</h1>
      <p>All checklist items are complete. /jt/08-ship is now unlocked.</p>
    </section>
  )
}

function FinalProofPage({ allTestsPassed, proofLinks, onProofChange }) {
  const [copyMessage, setCopyMessage] = useState('')

  const linkValidity = useMemo(() => {
    return {
      lovableLink: isValidUrl(proofLinks.lovableLink),
      githubLink: isValidUrl(proofLinks.githubLink),
      deployedLink: isValidUrl(proofLinks.deployedLink),
    }
  }, [proofLinks])

  const hasAllLinks = linkValidity.lovableLink && linkValidity.githubLink && linkValidity.deployedLink
  const isShipped = hasAllLinks && allTestsPassed

  const shipStatus = useMemo(() => {
    if (isShipped) {
      return 'Shipped'
    }

    if (proofLinks.lovableLink || proofLinks.githubLink || proofLinks.deployedLink || allTestsPassed) {
      return 'In Progress'
    }

    return 'Not Started'
  }, [isShipped, proofLinks, allTestsPassed])

  const submissionText = useMemo(() => {
    return [
      'Job Notification Tracker - Final Submission',
      '',
      'Lovable Project:',
      proofLinks.lovableLink,
      '',
      'GitHub Repository:',
      proofLinks.githubLink,
      '',
      'Live Deployment:',
      proofLinks.deployedLink,
      '',
      'Core Features:',
      '- Intelligent match scoring',
      '- Daily digest simulation',
      '- Status tracking',
      '- Test checklist enforced',
    ].join('\n')
  }, [proofLinks])

  function handleCopySubmission() {
    navigator.clipboard.writeText(submissionText).then(
      () => setCopyMessage('Final submission copied.'),
      () => setCopyMessage('Could not copy submission text.'),
    )
  }

  return (
    <section className="panel">
      <h1>Project 1 - Job Notification Tracker</h1>
      <div className="ship-badge-wrap">
        <span className={`ship-badge ship-${shipStatus.toLowerCase().replace(' ', '-')}`}>{shipStatus}</span>
      </div>

      <section className="proof-section">
        <h2>Step Completion Summary</h2>
        <div className="step-list">
          {stepSummary.map((step, index) => {
            const completed = index < 7 ? true : isShipped
            return (
              <div key={step} className="step-item">
                <span>{step}</span>
                <span className={completed ? 'step-complete' : 'step-pending'}>
                  {completed ? 'Completed' : 'Pending'}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="proof-section">
        <h2>Artifact Collection Inputs</h2>
        <label htmlFor="lovable-link">
          Lovable Project Link
          <input
            id="lovable-link"
            type="url"
            value={proofLinks.lovableLink}
            onChange={(event) => onProofChange('lovableLink', event.target.value)}
            placeholder="https://..."
          />
          {proofLinks.lovableLink && !linkValidity.lovableLink ? (
            <span className="validation-error">Enter a valid URL.</span>
          ) : null}
        </label>

        <label htmlFor="github-link">
          GitHub Repository Link
          <input
            id="github-link"
            type="url"
            value={proofLinks.githubLink}
            onChange={(event) => onProofChange('githubLink', event.target.value)}
            placeholder="https://github.com/..."
          />
          {proofLinks.githubLink && !linkValidity.githubLink ? (
            <span className="validation-error">Enter a valid URL.</span>
          ) : null}
        </label>

        <label htmlFor="deployed-link">
          Deployed URL (Vercel or equivalent)
          <input
            id="deployed-link"
            type="url"
            value={proofLinks.deployedLink}
            onChange={(event) => onProofChange('deployedLink', event.target.value)}
            placeholder="https://..."
          />
          {proofLinks.deployedLink && !linkValidity.deployedLink ? (
            <span className="validation-error">Enter a valid URL.</span>
          ) : null}
        </label>
      </section>

      <div className="digest-actions">
        <button type="button" className="action-btn primary" onClick={handleCopySubmission}>
          Copy Final Submission
        </button>
      </div>
      {copyMessage ? <p className="status-text">{copyMessage}</p> : null}

      {isShipped ? <p className="ship-confirmation">Project 1 Shipped Successfully.</p> : null}
    </section>
  )
}

export default function App() {
  const [savedIds, setSavedIds] = useState(() => loadSavedIds())
  const [preferences, setPreferences] = useState(() => loadPreferences())
  const [jobStatusMap, setJobStatusMap] = useState(() => loadStatusMap())
  const [statusUpdates, setStatusUpdates] = useState(() => loadStatusUpdates())
  const [testChecklistStatus, setTestChecklistStatus] = useState(() => loadTestChecklist())
  const [proofLinks, setProofLinks] = useState(() => loadProofLinks())
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds))
  }, [savedIds])

  useEffect(() => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
  }, [preferences])

  useEffect(() => {
    localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(jobStatusMap))
  }, [jobStatusMap])

  useEffect(() => {
    localStorage.setItem(STATUS_UPDATES_STORAGE_KEY, JSON.stringify(statusUpdates))
  }, [statusUpdates])

  useEffect(() => {
    localStorage.setItem(TEST_CHECKLIST_STORAGE_KEY, JSON.stringify(testChecklistStatus))
  }, [testChecklistStatus])

  useEffect(() => {
    localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(proofLinks))
  }, [proofLinks])

  useEffect(() => {
    if (!toastMessage) {
      return undefined
    }

    const timeout = setTimeout(() => setToastMessage(''), 2200)
    return () => clearTimeout(timeout)
  }, [toastMessage])

  function handleSaveToggle(id) {
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((value) => value !== id)
      }

      return [...prev, id]
    })
  }

  function handleStatusChange(jobId, status) {
    const currentStatus = getJobStatus(jobStatusMap, jobId)
    if (currentStatus === status) {
      return
    }

    setJobStatusMap((prev) => ({
      ...prev,
      [jobId]: status,
    }))

    setStatusUpdates((prev) => [
      ...prev,
      {
        jobId,
        status,
        changedAt: new Date().toLocaleString(),
      },
    ])

    if (status === 'Applied' || status === 'Rejected' || status === 'Selected') {
      setToastMessage(`Status updated: ${status}`)
    }
  }

  function handleChecklistToggle(itemId, checked) {
    setTestChecklistStatus((prev) => ({
      ...prev,
      [itemId]: checked,
    }))
  }

  function handleChecklistReset() {
    setTestChecklistStatus(Object.fromEntries(testChecklistItems.map((item) => [item.id, false])))
  }

  function handleProofChange(field, value) {
    setProofLinks((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const allTestsPassed = useMemo(() => {
    return testChecklistItems.every((item) => Boolean(testChecklistStatus[item.id]))
  }, [testChecklistStatus])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/dashboard"
          element={
            <DashboardPage
              savedIds={savedIds}
              onSaveToggle={handleSaveToggle}
              preferences={preferences}
              jobStatusMap={jobStatusMap}
              onStatusChange={handleStatusChange}
            />
          }
        />
        <Route path="/settings" element={<SettingsPage preferences={preferences} onSave={setPreferences} />} />
        <Route
          path="/saved"
          element={
            <SavedPage
              savedIds={savedIds}
              onSaveToggle={handleSaveToggle}
              preferences={preferences}
              jobStatusMap={jobStatusMap}
              onStatusChange={handleStatusChange}
            />
          }
        />
        <Route path="/digest" element={<DigestPage preferences={preferences} statusUpdates={statusUpdates} />} />
        <Route path="/proof" element={<ProofPage />} />
        <Route
          path="/jt/07-test"
          element={
            <TestChecklistPage
              checklistStatus={testChecklistStatus}
              onToggle={handleChecklistToggle}
              onReset={handleChecklistReset}
            />
          }
        />
        <Route path="/jt/08-ship" element={<ShipPage allTestsPassed={allTestsPassed} />} />
        <Route
          path="/jt/proof"
          element={
            <FinalProofPage
              allTestsPassed={allTestsPassed}
              proofLinks={proofLinks}
              onProofChange={handleProofChange}
            />
          }
        />
      </Routes>
      {toastMessage ? <div className="toast">{toastMessage}</div> : null}
    </Layout>
  )
}
