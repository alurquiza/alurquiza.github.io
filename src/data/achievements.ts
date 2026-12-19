export type BoardKind = 'gold' | 'silver' | 'bronze' | 'entered' | 'study' | 'work';

export const awards: { contest: string; result: string }[] = [
  { contest: 'Cuban Olympiad in Informatics', result: 'Gold medal 2015, 2016, 2017' },
  { contest: 'Iberoamerican Olympiad in Informatics', result: 'Bronze 2015 and 2016, gold 2017' },
  {
    contest: 'ICPC Caribbean Regional',
    result: 'Four participations (2018, 2019, 2021, 2022) and three medals: bronze 2019, silver 2021, silver 2022',
  },
];

export const community: string[] = [
  'Coach and director of the ICPC programme at Universidad de Las Tunas, 2023–2025.',
  'Judging committee member, ICPC Caribbean Finals qualifier 2023.',
  'Speaker at the Iberoamerican Camp, Iberoamerican Olympiad in Informatics 2023.',
];

export const boardRows: {
  label: string;
  items: { kind: BoardKind; from: number; to: number; label: string }[];
}[] = [
  {
    label: 'Cuban Olympiad in Informatics',
    items: [
      { kind: 'gold', from: 2015, to: 2015, label: 'Gold' },
      { kind: 'gold', from: 2016, to: 2016, label: 'Gold' },
      { kind: 'gold', from: 2017, to: 2017, label: 'Gold' },
    ],
  },
  {
    label: 'Iberoamerican Olympiad in Informatics',
    items: [
      { kind: 'bronze', from: 2015, to: 2015, label: 'Bronze' },
      { kind: 'bronze', from: 2016, to: 2016, label: 'Bronze' },
      { kind: 'gold', from: 2017, to: 2017, label: 'Gold' },
    ],
  },
  {
    label: 'ICPC Caribbean Regional',
    items: [
      { kind: 'entered', from: 2018, to: 2018, label: 'Entered' },
      { kind: 'bronze', from: 2019, to: 2019, label: 'Bronze' },
      { kind: 'silver', from: 2021, to: 2021, label: 'Silver' },
      { kind: 'silver', from: 2022, to: 2022, label: 'Silver' },
    ],
  },
  {
    label: 'BSc Computer Science',
    items: [{ kind: 'study', from: 2018, to: 2022, label: '2018–2022' }],
  },
  {
    label: 'Coach and professor',
    items: [{ kind: 'study', from: 2022, to: 2025, label: '2022–2025' }],
  },
  {
    label: 'Full-stack developer',
    items: [{ kind: 'work', from: 2024, to: 2026, label: 'Since 2024' }],
  },
];
