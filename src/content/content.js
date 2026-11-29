import { readingPage } from './portfolio-pages.js';
export const copy = {
  Résumé: [
    'DESK COMPUTER',
    'Yash Parmar’s résumé',
    'Use the up and down controls to read the résumé on the laptop.',
  ],
  About: [
    'CS + MATH / STEVENS',
    'Hey, I’m Yash.',
    'I build things for fun or to fix little problems I run into every day. Between builds, I follow AI research and contribute to open source. I’ve been a Marvel fan for as long as I can remember!',
  ],
  Projects: readingPage('Projects', 0),
  Experience: readingPage('Experience', 0),
  Records: [
    'YASH / AFTER HOURS',
    'Off the clock.',
    'The music corner of my room. My favorite albums and playlists will live here; the first selections are still to come.',
  ],
  Help: ['YOUR QUICK START', 'A little spidey sense.', ''],
};

export const contactLine = 'Reach out to me at yparmar[at]gmail[dot]com';
export const sectionNotes = {
  About: 'Let’s build something together!',
  Projects: 'C++ / PYTHON / COMPUTER ARCHITECTURE',
  Experience: 'development / teaching / data science',
  Records: 'MUSIC PICKS / COMING SOON',
};
