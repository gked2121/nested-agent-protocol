// Resolve these facts in the service. A caller-supplied label is not authoritative.
export function decide({ grants, sources, combined, localReady } = {}) {
  if (!Array.isArray(grants) || !Array.isArray(sources) || sources.length === 0) return 'deny'
  const labels = [...sources, combined]
  if (labels.some(x => x !== 'public' && x !== 'restricted')) return 'deny'
  if (labels.every(x => x === 'public') && grants.includes('public:read')) return 'allow'
  if (grants.includes('panel:launch') && localReady === true) return 'launch'
  return 'deny'
}
