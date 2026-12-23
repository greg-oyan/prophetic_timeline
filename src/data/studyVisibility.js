export function isProposedVisible(search = globalThis.location?.search) {
  return new URLSearchParams(search).get('preview') === 'proposed';
}

export function getVisibleStudyEntries(entries, search) {
  const preview = isProposedVisible(search);
  return entries.filter(({ status }) => status === 'approved' || (preview && status === 'proposed'));
}
