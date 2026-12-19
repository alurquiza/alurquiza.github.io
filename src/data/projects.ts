export const projects: {
  slug: string;
  title: string;
  summary: string;
  role?: string;
  stack: string[];
  period: string;
  status: string;
  link?: string;
}[] = [
  {
    slug: 'compra-saldo',
    title: 'Compra Saldo',
    summary:
      'A Telegram storefront that sells Cuban mobile top-ups. Once a payment is approved, the backend queues a job; Android phones on the carrier network execute the transfer over USSD and report back.',
    stack: ['Kotlin', 'Spring Boot', 'PostgreSQL', 'Android', 'TypeScript', 'grammY', 'Playwright'],
    period: '2026 – present',
    status: 'In production',
    link: 'https://t.me/comprasaldo_bot',
  },
  {
    slug: 'p2p-arbitrage-bot',
    title: 'P2P Arbitrage Bot',
    summary:
      'An autonomous daemon that watches a peer-to-peer marketplace and executes profitable trades under fail-closed safety and rate-limit rules. I operate it from a Telegram bot and a native Android app.',
    stack: ['Python', 'SQLite', 'Docker', 'Kotlin', 'Android'],
    period: '2026 – present',
    status: 'In production',
  },
  {
    slug: 'cambiauno',
    title: 'CambiaUno',
    summary:
      'A live remittance web service: a customer site, a private operator PWA, and on-chain USDT payment detection.',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Playwright'],
    period: '2026 – present',
    status: 'Live since 27 Oct 2026',
    link: 'https://cambiauno.tech',
  },
  {
    slug: 'hermes-assistant',
    title: 'Hermes Assistant',
    summary:
      'A personal operations setup built around an existing AI agent on a VPS: Telegram reports, log reviews, and service restarts limited to an allow-list.',
    role: 'Solo: deployment, ops bridge, report scripts and operation',
    stack: ['Docker Compose', 'Python', 'Bash'],
    period: '2026 – present',
    status: 'In personal use',
  },
];

export const otherWork: { text: string; links?: { label: string; href: string }[] }[] = [
  {
    text: 'Competitive-programming solutions',
    links: [
      { label: 'codes repository', href: 'https://github.com/alurquiza/codes' },
      { label: 'SPOJ repository', href: 'https://github.com/alurquiza/SPOJ' },
    ],
  },
  { text: 'apy-optimizer: a Python CLI that ranks fixed-term investment offers by full-year profit.' },
  { text: 'A cost-model study of context auto-compaction in AI coding agents.' },
];
