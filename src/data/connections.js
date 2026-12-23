export const threads = ['covenant', 'temple', 'exile', 'kingship'];

export const linkTypes = ['quotation', 'allusion', 'pattern', 'traditional reading'];

export const connections = [
  {
    id: 'creation-renewed', sourceEventId: 1, targetEventId: 42,
    sourcePassage: 'Genesis 1:1', laterPassage: 'Revelation 21:1',
    linkType: 'pattern', threads: ['covenant'],
    note: 'Revelation’s vision of a new heaven and earth echoes the scope of Genesis’s opening.',
    status: 'proposed',
  },
  {
    id: 'tree-of-life', sourceEventId: 2, targetEventId: 42,
    sourcePassage: 'Genesis 3:22-24', laterPassage: 'Revelation 22:2',
    linkType: 'allusion', threads: ['exile'],
    note: 'Genesis ends the Eden account by guarding access to the tree of life. Revelation places that tree in the renewed city.',
    status: 'proposed',
  },
  {
    id: 'blood-of-abel', sourceEventId: 3, targetEventId: 32,
    sourcePassage: 'Genesis 4:8', laterPassage: 'Matthew 23:35',
    linkType: 'allusion', threads: ['exile'],
    note: 'Jesus names Abel in a warning about the shedding of righteous blood.',
    status: 'proposed',
  },
  {
    id: 'days-of-noah', sourceEventId: 4, targetEventId: 39,
    sourcePassage: 'Genesis 7:21-23', laterPassage: 'Matthew 24:37-39',
    linkType: 'pattern', threads: ['exile'],
    note: 'Jesus compares the unexpected arrival of the flood in Noah’s day with the coming of the Son of Man.',
    status: 'proposed',
  },
  {
    id: 'abraham-blessing', sourceEventId: 5, targetEventId: 38,
    sourcePassage: 'Genesis 12:3', laterPassage: 'Acts 3:25',
    linkType: 'quotation', threads: ['covenant'],
    note: 'Peter invokes the ancestral promise that all families will be blessed. His wording also recalls related promises in Genesis.',
    status: 'proposed',
  },
  {
    id: 'circumcision-debate', sourceEventId: 6, targetEventId: 38,
    sourcePassage: 'Genesis 17:10-11', laterPassage: 'Acts 15:1-2',
    linkType: 'allusion', threads: ['covenant'],
    note: 'Genesis identifies circumcision as a covenant sign. Acts records a dispute over whether Gentile believers must be circumcised.',
    status: 'proposed',
  },
  {
    id: 'isaac-carries-wood', sourceEventId: 7, targetEventId: 35,
    sourcePassage: 'Genesis 22:6-8', laterPassage: 'John 19:17-18',
    linkType: 'traditional reading', threads: ['covenant'],
    note: 'In a Christian typological reading, Isaac carrying wood can be compared with Jesus carrying the cross. John does not name Isaac, and the two stories end differently.',
    status: 'proposed',
  },
  {
    id: 'jacob-and-angels', sourceEventId: 8, targetEventId: 32,
    sourcePassage: 'Genesis 28:12', laterPassage: 'John 1:51',
    linkType: 'allusion', threads: ['temple'],
    note: 'John reuses the image of angels ascending and descending, placing the Son of Man where Jacob’s dream pictured the stairway.',
    status: 'proposed',
  },
  {
    id: 'joseph-sold', sourceEventId: 9, targetEventId: 38,
    sourcePassage: 'Genesis 37:28', laterPassage: 'Acts 7:9-10',
    linkType: 'allusion', threads: ['exile'],
    note: 'Stephen expressly retells Joseph’s sale into Egypt as part of his account of Israel’s history.',
    status: 'proposed',
  },
  {
    id: 'god-of-the-living', sourceEventId: 10, targetEventId: 32,
    sourcePassage: 'Exodus 3:6', laterPassage: 'Matthew 22:31-32',
    linkType: 'quotation', threads: ['covenant'],
    note: 'In a debate about resurrection, Jesus quotes God’s self-identification to Moses at the bush.',
    status: 'proposed',
  },
  {
    id: 'passover-table', sourceEventId: 12, targetEventId: 34,
    sourcePassage: 'Exodus 12:13-14', laterPassage: 'Luke 22:14-20',
    linkType: 'pattern', threads: ['covenant'],
    note: 'Exodus institutes a remembrance of deliverance. Luke sets Jesus’s meal and instruction to remember him in a Passover setting.',
    status: 'proposed',
  },
  {
    id: 'unbroken-bones', sourceEventId: 12, targetEventId: 35,
    sourcePassage: 'Exodus 12:46', laterPassage: 'John 19:36',
    linkType: 'allusion', threads: ['covenant'],
    note: 'John’s fulfillment statement recalls the Passover rule against breaking a bone. Psalm 34:20 is another possible source.',
    status: 'proposed',
  },
  {
    id: 'blood-of-the-covenant', sourceEventId: 14, targetEventId: 34,
    sourcePassage: 'Exodus 24:8', laterPassage: 'Matthew 26:28',
    linkType: 'allusion', threads: ['covenant'],
    note: 'Jesus’s words about the cup recall the covenant language spoken by Moses at Sinai.',
    status: 'proposed',
  },
  {
    id: 'dwelling-among-us', sourceEventId: 15, targetEventId: 32,
    sourcePassage: 'Exodus 25:8', laterPassage: 'John 1:14',
    linkType: 'allusion', threads: ['temple'],
    note: 'The sanctuary is to be a place where God dwells among the people. John describes the Word dwelling among people and revealing glory.',
    status: 'proposed',
  },
  {
    id: 'god-dwells-with-them', sourceEventId: 15, targetEventId: 42,
    sourcePassage: 'Exodus 25:8', laterPassage: 'Revelation 21:3',
    linkType: 'pattern', threads: ['temple', 'covenant'],
    note: 'The sanctuary’s purpose of divine presence among the people has a counterpart in Revelation’s vision of God dwelling with humanity.',
    status: 'proposed',
  },
  {
    id: 'throne-of-david', sourceEventId: 18, targetEventId: 30,
    sourcePassage: '2 Samuel 7:12-13', laterPassage: 'Luke 1:32-33',
    linkType: 'allusion', threads: ['covenant', 'kingship'],
    note: 'Gabriel’s promise of David’s throne and a kingdom without end echoes the promise about David’s offspring and throne.',
    status: 'proposed',
  },
  {
    id: 'david-at-pentecost', sourceEventId: 18, targetEventId: 37,
    sourcePassage: '2 Samuel 7:12-13', laterPassage: 'Acts 2:29-31',
    linkType: 'allusion', threads: ['kingship', 'covenant'],
    note: 'Peter joins the promise of a Davidic heir to his reading of the resurrection, also drawing on the Psalms.',
    status: 'proposed',
  },
  {
    id: 'temple-and-body', sourceEventId: 19, targetEventId: 32,
    sourcePassage: '1 Kings 8:27', laterPassage: 'John 2:19-21',
    linkType: 'pattern', threads: ['temple'],
    note: 'Solomon questions whether any building can contain God; John identifies the temple in Jesus’s saying as his body. This is a thematic comparison, not a quotation.',
    status: 'proposed',
  },
  {
    id: 'glory-without-a-temple', sourceEventId: 19, targetEventId: 42,
    sourcePassage: '1 Kings 8:10-11', laterPassage: 'Revelation 21:22-23',
    linkType: 'pattern', threads: ['temple'],
    note: 'The glory of God fills Solomon’s temple. In Revelation, divine glory lights the city, which has no separate temple building.',
    status: 'proposed',
  },
  {
    id: 'the-immanuel-sign', sourceEventId: 22, targetEventId: 30,
    sourcePassage: 'Isaiah 7:14', laterPassage: 'Matthew 1:22-23',
    linkType: 'quotation', threads: ['kingship'],
    note: 'Matthew quotes Isaiah’s sign to explain Jesus’s birth. The two passages use different English wording here and should also be read in their respective contexts.',
    status: 'proposed',
  },
  {
    id: 'counted-with-transgressors', sourceEventId: 22, targetEventId: 34,
    sourcePassage: 'Isaiah 53:12', laterPassage: 'Luke 22:37',
    linkType: 'quotation', threads: ['covenant'],
    note: 'Luke presents Jesus quoting a line from Isaiah’s servant poem and applying it to what is about to happen to him.',
    status: 'proposed',
  },
  {
    id: 'philip-and-isaiah', sourceEventId: 22, targetEventId: 38,
    sourcePassage: 'Isaiah 53:7-8', laterPassage: 'Acts 8:32-35',
    linkType: 'quotation', threads: ['covenant'],
    note: 'Acts quotes Isaiah and describes Philip using the passage to explain the good news about Jesus.',
    status: 'proposed',
  },
  {
    id: 'temple-destructions', sourceEventId: 24, targetEventId: 39,
    sourcePassage: '2 Kings 25:8-10', laterPassage: 'Matthew 24:1-2',
    linkType: 'pattern', threads: ['temple', 'exile'],
    note: 'Kings narrates the burning of the First Temple. Jesus warns of destruction at the Second Temple. The two episodes concern different buildings and historical settings.',
    status: 'proposed',
  },
  {
    id: 'daniel-and-desolation', sourceEventId: 26, targetEventId: 39,
    sourcePassage: 'Daniel 9:27', laterPassage: 'Matthew 24:15',
    linkType: 'allusion', threads: ['temple', 'exile'],
    note: 'Jesus names Daniel when describing a desolating sacrilege. Related language appears in Daniel 11:31 and 12:11 as well, so the reference need not be exclusive to Daniel 9.',
    status: 'proposed',
  },
  {
    id: 'coming-with-clouds', sourceEventId: 26, targetEventId: 41,
    sourcePassage: 'Daniel 7:13-14', laterPassage: 'Revelation 1:7',
    linkType: 'allusion', threads: ['kingship'],
    note: 'Revelation’s cloud-coming imagery recalls Daniel’s humanlike figure, while its language of piercing and mourning also recalls Zechariah 12:10.',
    status: 'proposed',
  },
];

export function isProposedVisible(search = globalThis.location?.search) {
  return new URLSearchParams(search).get('preview') === 'proposed';
}

export function getVisibleConnections(search) {
  const preview = isProposedVisible(search);
  return connections.filter(({ status }) => status === 'approved' || (preview && status === 'proposed'));
}
