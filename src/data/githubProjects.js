/** Curated from https://github.com/Leneord1 — public repo metadata. */
import { resumeProjects } from './resume.js'

export const githubProfileUrl = 'https://github.com/Leneord1'
export const personalProjectRows = [
  {
    name: 'perso',
    description:
      'Personal portfolio with a résumé, project pages, and interactive utilities.',
    stack: 'JavaScript, React, Vite, Vercel',
    repoUrl: 'https://github.com/Leneord1/perso',
    liveUrl: 'https://perso-alpha-one.vercel.app',
  },
  {
    name: 'Headspace_Wanderers',
    description: 'Team project from UGAHacks 11 in February 2026.',
    stack: 'C++',
    repoUrl: 'https://github.com/Leneord1/Headspace_Wanderers',
  },
  {
    name: 'Headspace_Wizards',
    description: 'Hackathon / web work under the Headspace Wizards theme.',
    stack: 'JavaScript',
    repoUrl: 'https://github.com/Leneord1/Headspace_Wizards',
  },
  {
    name: 'UGAHacksX_1',
    description: 'Project from UGAHacks 10 in February 2025.',
    stack: 'JavaScript',
    repoUrl: 'https://github.com/Leneord1/UGAHacksX_1',
  },
  {
    name: 'AppRecords',
    description: 'Python utility for application / records workflows.',
    stack: 'Python',
    repoUrl: 'https://github.com/Leneord1/AppRecords',
  },
]

/** Résumé projects and additional coursework. */
export const professionalProjectRows = [
  ...resumeProjects,
  {
    name: 'SWE4663_Group2_SPR25',
    description: 'SWE 4663 Group 2 project from Spring 2025.',
    stack: 'Java',
    repoUrl: 'https://github.com/Leneord1/SWE4663_Group2_SPR25',
  },
  {
    name: 'CS3502_02_Docker',
    description: 'Operating systems coursework using Docker.',
    stack: 'Docker',
    repoUrl: 'https://github.com/Leneord1/CS3502_02_Docker',
  },
]

export const highlightedProjectRows = [
  ...resumeProjects,
  personalProjectRows[0],
  personalProjectRows[1],
  personalProjectRows[3],
]
