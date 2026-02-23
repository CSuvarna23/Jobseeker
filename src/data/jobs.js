const companies = [
  'Infosys',
  'TCS',
  'Wipro',
  'Accenture',
  'Capgemini',
  'Cognizant',
  'IBM',
  'Oracle',
  'SAP',
  'Dell',
  'Amazon',
  'Flipkart',
  'Swiggy',
  'Razorpay',
  'PhonePe',
  'Paytm',
  'Zoho',
  'Freshworks',
  'Juspay',
  'CRED',
  'ByteNest Labs',
  'CloudPe',
  'StackOrbit',
  'FinAstra Tech',
  'CodeMint Systems',
  'DataSprout AI',
  'GridLeap',
  'NovaHire Tech',
  'PixelRoot',
  'DevQuotient',
]

const titles = [
  'SDE Intern',
  'Graduate Engineer Trainee',
  'Junior Backend Developer',
  'Frontend Intern',
  'QA Intern',
  'Data Analyst Intern',
  'Java Developer (0-1)',
  'Python Developer (Fresher)',
  'React Developer (1-3)',
]

const locations = [
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Mumbai',
  'Gurugram',
  'Noida',
  'Kochi',
  'Ahmedabad',
  'Remote - India',
]

const modes = ['Remote', 'Hybrid', 'Onsite']
const experiences = ['Fresher', '0-1', '1-3', '3-5']
const sources = ['LinkedIn', 'Naukri', 'Indeed']

const skillsPool = [
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'Java',
  'Spring Boot',
  'Python',
  'Django',
  'SQL',
  'PostgreSQL',
  'MongoDB',
  'Git',
  'REST APIs',
  'AWS',
  'Docker',
  'JUnit',
  'Cypress',
  'Power BI',
  'Excel',
  'Data Cleaning',
]

const internshipSalaries = ['₹15k–₹40k/month Internship', '₹20k–₹35k/month Internship']
const fullTimeSalaries = ['3–5 LPA', '6–10 LPA', '10–18 LPA']

function salaryFor(title, index) {
  if (title.includes('Intern')) {
    return internshipSalaries[index % internshipSalaries.length]
  }

  if (title.includes('(1-3)')) {
    return fullTimeSalaries[1]
  }

  if (title.includes('(0-1)')) {
    return fullTimeSalaries[index % 2]
  }

  return fullTimeSalaries[index % fullTimeSalaries.length]
}

function applySearchUrl(title, company, location) {
  const keywords = encodeURIComponent(`${title} ${company} ${location}`)
  return `https://www.linkedin.com/jobs/search/?keywords=${keywords}`
}

function descriptionFor(title, company, location, mode) {
  return [
    `${company} is hiring for a ${title} role focused on production-quality delivery for customer-facing products.`,
    `You will collaborate with engineering and product teams across ${location} in a ${mode.toLowerCase()} setup to build reliable features.`,
    'The role offers mentorship, structured code reviews, and clear ownership from the first sprint.',
  ].join('\n')
}

function skillsFor(index) {
  return [
    skillsPool[index % skillsPool.length],
    skillsPool[(index + 3) % skillsPool.length],
    skillsPool[(index + 7) % skillsPool.length],
    skillsPool[(index + 11) % skillsPool.length],
  ]
}

export const jobs = Array.from({ length: 60 }, (_, index) => {
  const id = index + 1
  const title = titles[index % titles.length]
  const company = companies[index % companies.length]
  const location = locations[(index * 3) % locations.length]
  const mode = modes[index % modes.length]
  const postedDaysAgo = index % 11

  return {
    id,
    title,
    company,
    location,
    mode,
    experience: experiences[(index + 1) % experiences.length],
    skills: skillsFor(index),
    source: sources[index % sources.length],
    postedDaysAgo,
    salaryRange: salaryFor(title, index),
    applyUrl: applySearchUrl(title, company, location),
    description: descriptionFor(title, company, location, mode),
  }
})
