import { readFileSync, writeFileSync } from 'node:fs';
import { connections } from '../connections.js';

const input = process.argv[2];
if (!input) throw new Error('Supply the path to eng-web_vpl.txt');

const translation = 'World English Bible Classic';
const license = 'Public domain';
const sourceUrl = 'https://ebible.org/Scriptures/eng-web_vpl.zip';
const bookCodes = {
  Genesis: 'GEN', Exodus: 'EXO', '2 Samuel': '2SA', '1 Kings': '1KI', '2 Kings': '2KI',
  Isaiah: 'ISA', Daniel: 'DAN', Matthew: 'MAT', Luke: 'LUK', John: 'JOH',
  Acts: 'ACT', Revelation: 'REV',
};

const verseTexts = new Map();
for (const line of readFileSync(input, 'utf8').split(/\r?\n/)) {
  const match = line.match(/^(\w{3} \d+:\d+) (.+)$/u);
  if (match) verseTexts.set(match[1], match[2]);
}

const refs = new Set(connections.flatMap(({ sourcePassage, laterPassage }) => [sourcePassage, laterPassage]));
const passages = {};
for (const passage of refs) {
  const match = passage.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/u);
  if (!match) throw new Error(`Invalid single-chapter passage: ${passage}`);
  const [, book, chapter, first, last = first] = match;
  if (!bookCodes[book] || Number(last) < Number(first)) throw new Error(`Invalid passage: ${passage}`);
  const verses = [];
  for (let verse = Number(first); verse <= Number(last); verse++) {
    const text = verseTexts.get(`${bookCodes[book]} ${chapter}:${verse}`);
    if (!text) throw new Error(`Missing verse: ${book} ${chapter}:${verse}`);
    verses.push({ ref: `${book} ${chapter}:${verse}`, text });
  }
  passages[passage] = { translation, license, sourceUrl, verses };
}
writeFileSync(new URL('./passages.json', import.meta.url), `${JSON.stringify(passages, null, 2)}\n`);
