// Substance selection is stored as a single comma-joined string in the
// profile (localStorage + Supabase), e.g. "Alcohol, Cannabis".
//
// Bug history: the option used to be "Stimulants (cocaine, meth)" — the
// comma inside the label made split(', ') produce the fragments
// "Stimulants (cocaine" and "meth)", which never matched the option, so it
// never highlighted, never toggled off, and every tap appended another copy.
//
// The label is now comma-free, and parseSubstances() repairs legacy stored
// values (repeated/split fragments) so existing data displays once and can
// be toggled off. Storage format is unchanged.

export const SUBSTANCES = [
  'Alcohol', 'Opioids', 'Stimulants (cocaine/meth)', 'Cannabis',
  'Benzodiazepines', 'Nicotine', 'Gambling', 'Multiple substances', 'Other',
];

const LEGACY_LABEL = 'Stimulants (cocaine, meth)';
const CURRENT_LABEL = 'Stimulants (cocaine/meth)';
// Fragments produced when the legacy label was split on ', '.
const LEGACY_FRAGMENTS = ['Stimulants (cocaine', 'meth)'];

/**
 * Parse a stored substance string into a clean, deduped array of labels.
 * Handles legacy values containing the old comma label, its split
 * fragments, and duplicates of any option. Unknown non-empty values are
 * preserved (deduped) so no user data is silently dropped.
 */
export function parseSubstances(value) {
  if (Array.isArray(value)) value = value.join(', ');
  if (!value || typeof value !== 'string') return [];

  // Collapse every occurrence of the legacy label (whole or split into
  // fragments, in any repetition) into the current label before splitting.
  let normalized = value.split(LEGACY_LABEL).join(CURRENT_LABEL);
  // Split-fragment form: "Stimulants (cocaine, meth)" is identical to the
  // legacy label, but fragments may also appear separated by other entries
  // or repeated unevenly, e.g. "Stimulants (cocaine, Alcohol, meth)".
  const parts = normalized.split(',').map(p => p.trim()).filter(Boolean);

  const result = [];
  const seen = new Set();
  const push = (label) => {
    if (label && !seen.has(label)) {
      seen.add(label);
      result.push(label);
    }
  };

  for (const part of parts) {
    if (LEGACY_FRAGMENTS.includes(part)) {
      push(CURRENT_LABEL);
    } else {
      push(part);
    }
  }
  return result;
}

/** Serialize selected labels back to the stored comma-joined string. */
export function serializeSubstances(list) {
  return parseSubstances(Array.isArray(list) ? list.join(', ') : list).join(', ');
}

/** Normalize a stored string (repair legacy label, dedupe) in place. */
export function normalizeSubstanceString(value) {
  return serializeSubstances(parseSubstances(value));
}

/** Toggle one option in a stored string; returns the new stored string. */
export function toggleSubstance(value, option) {
  const selected = parseSubstances(value);
  const next = selected.includes(option)
    ? selected.filter(s => s !== option)
    : [...selected, option];
  return next.join(', ');
}
