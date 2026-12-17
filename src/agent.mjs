// Synthetic data only. No credentials, user files, external calls or stored conversations.
const beds = [
  { name: 'Basil', location: 'East', sensor: 'H-42' },
  { name: 'Mint', location: 'West', sensor: 'M-19' }
]
const schedule = [
  { sensor: 'M-19', visit: 'Thursday at 14:00' },
  { sensor: 'H-42', visit: 'Tuesday at 09:00' }
]

export function reply({ question, previous }) {
  const selected = beds.find(row => question.toLowerCase().includes(row.name.toLowerCase()))
  const bed = selected ?? beds.find(row => row.name === previous)
  if (!bed) return { text: 'Choose basil or mint to begin.', sources: [] }
  if (/when|visit|check|schedule|service/i.test(question)) {
    const job = schedule.find(row => row.sensor === bed.sensor)
    if (!job) throw Error('No matching visit')
    return { text: bed.name + ' is scheduled for ' + job.visit + '.', previous: bed.name, sources: ['Beds', 'Visits'] }
  }
  return { text: bed.name + ' is in the ' + bed.location + ' house, sensor ' + bed.sensor + '.', previous: bed.name, sources: ['Beds'] }
}
