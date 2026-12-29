import { connections } from './connections.js';
import { dateRanges } from './dateRanges.js';
import { guidedPath } from './guidedPath.js';
import { getVisibleStudyEntries } from './studyVisibility.js';
import { traditions } from './traditions.js';

const rooms = new Map([
  ['web', connections],
  ['passage', connections],
  ['traditions', traditions],
  ['dates', dateRanges],
  ['guided', [guidedPath]],
]);

export function hasStudyContent(view, search) {
  return !rooms.has(view) || getVisibleStudyEntries(rooms.get(view), search).length > 0;
}
