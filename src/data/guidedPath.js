export const guidedPath = {
  id: 'promise-presence-and-renewal',
  title: 'Promise, presence, and renewal',
  description: 'Read five pairs of passages from Genesis to Revelation. At each stop, read both excerpts aloud, compare how they use an image or promise, and discuss the questions.',
  status: 'proposed',
  stops: [
    {
      connectionId: 'abraham-blessing',
      eventIds: [5, 38],
      title: 'A blessing for the families of the earth',
      minutes: 3,
      questions: [
        'How wide is the promise in Genesis? Which parts of that promise does Peter emphasize in Acts?',
        'Who is Peter addressing, and how might that audience hear his appeal to Abraham?',
      ],
    },
    {
      connectionId: 'blood-of-the-covenant',
      eventIds: [14, 34],
      title: 'The language of covenant',
      minutes: 4,
      questions: [
        'Which words connect the two passages, and how do the settings and actions differ?',
        'What does Matthew add to the covenant language, and how does that addition shape the meaning of the meal?',
      ],
    },
    {
      connectionId: 'throne-of-david',
      eventIds: [18, 30],
      title: 'David’s throne and an enduring kingdom',
      minutes: 4,
      questions: [
        'What does the promise mean in its setting as a promise to David about his offspring?',
        'What does Luke keep from that promise, and how does the angel’s announcement apply it to Jesus?',
      ],
    },
    {
      connectionId: 'philip-and-isaiah',
      eventIds: [22, 38],
      title: 'Reading Isaiah with Philip',
      minutes: 5,
      questions: [
        'What does the reader in Acts want to know before Philip begins to explain Isaiah?',
        'What features of the servant poem make Philip’s reading possible? What questions do you still have about the poem in its own setting?',
        'How would you explain Philip’s reading without assuming it is the only way the passage has been understood?',
      ],
    },
    {
      connectionId: 'god-dwells-with-them',
      eventIds: [15, 42],
      title: 'God dwelling with the people',
      minutes: 4,
      questions: [
        'What stays the same about divine presence in Exodus and Revelation, and what changes in scale or setting?',
        'Which of the five pairs quotes directly and which depends on a shared image or pattern? What difference does that make to your reading?',
      ],
    },
  ],
};

export function getGuidedMinutes(path) {
  return path.stops.reduce((total, { minutes }) => total + minutes, 0);
}
