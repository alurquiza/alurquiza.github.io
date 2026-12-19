export const profile: {
  name: string;
  role: string;
  location: string;
  tagline: string;
  about: string[];
  links: { github: string; linkedin: string; email: string; cv: string };
  education: { title: string; place: string; years: string }[];
  languages: { lang: string; level: string }[];
} = {
  name: 'Alben Luis Urquiza Rojas',
  role: 'Full-Stack Software Engineer',
  location: 'Madrid, Spain',
  tagline:
    'I build AI-assisted products and operational systems end to end: design, code, deployment and day-to-day operation.',
  about: [
    'Full-stack software engineer with more than ten years of programming experience. I came up through competitive programming, with medals at the Iberoamerican Olympiad in Informatics and the ICPC Caribbean Regional, and later coached and taught algorithms at university level.',
    'Today I design, build, deploy and operate production systems across backend, web, Android and Linux servers, often as the only engineer. I work with agentic tools such as Claude Code and Codex, and I keep the results honest with heavy automated testing and fail-closed defaults.',
  ],
  links: {
    github: 'https://github.com/alurquiza',
    linkedin: 'https://www.linkedin.com/in/alurquiza',
    email: 'mailto:albenurquiza@gmail.com',
    cv: '/Alben_Urquiza_CV.pdf',
  },
  education: [
    { title: 'BSc Computer Science', place: 'University of Havana, Cuba', years: '2018–2022' },
  ],
  languages: [
    { lang: 'Spanish', level: 'native' },
    { lang: 'English', level: 'professional working' },
  ],
};
