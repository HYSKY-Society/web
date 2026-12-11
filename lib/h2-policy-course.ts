import type { ReadingMaterial } from './courses'
import type { CourseLesson } from './course-lesson'

export const H2_POLICY_COURSE_SLUG = 'h2-aviation-policy'

export const h2PolicyLessons: CourseLesson[] = [
  { id: '1', title: 'Lecture 1: What Is Public Policy? (And How It Actually Shapes Industries)', videoUrl: 'https://www.youtube.com/embed/8KiEev5aPCs', slidesUrl: null },
  { id: '2', title: 'Lecture 2: Understanding Policy Gaps in Hydrogen Aviation', videoUrl: 'https://www.youtube.com/embed/dtKjB7VvKUc', slidesUrl: 'https://drive.google.com/file/d/1wxuBI50wPi7MNFmEnkbgRtyj8v8YBeg5/view' },
  { id: '3', title: 'Lecture 3: VFS Case Study & FAA Case Study', videoUrl: 'https://www.youtube.com/embed/F9comieSTpU', slidesUrl: null },
  { id: '4', title: 'Lecture 4: How and When to Engage with a Lobbying Firm', videoUrl: 'https://www.youtube.com/embed/mCLtuY71FTk', slidesUrl: null },
  { id: '5', title: 'Lecture 5: Capstone Launch: Contacting Your Members', videoUrl: 'https://www.youtube.com/embed/MfxBoAFEkjA', slidesUrl: null },
  { id: '6', title: 'Lecture 6: H2 Aviation Policy & Power', videoUrl: 'https://www.youtube.com/embed/5yxZ1MPhhuk', slidesUrl: null },
]

export const h2PolicyGuidebook = {
  title: 'Advocating for Hydrogen Aviation in the U.S.',
  url: 'https://drive.google.com/file/d/1KSCyHI9i2lFiIXppJVhTjE9Y8p--P1Hq/view',
}

// Paid-only reading list (from the "Policy Course Reading Materials" Drive doc).
export const h2PolicyReadingMaterials: ReadingMaterial[] = [
  { label: 'Course Guidebook: Advocating for Hydrogen Aviation in the U.S.', url: 'https://drive.google.com/file/d/1KSCyHI9i2lFiIXppJVhTjE9Y8p--P1Hq/view' },
  { label: 'Capstone Project', url: 'https://docs.google.com/document/d/1fAvlLSG1wLnQNurcjB2Qc15YXQ0NPTgZYxBPTKJB8JA/edit' },
  { label: 'Updated FY27 House Approps Markup Schedule', url: 'https://docs.google.com/document/d/1N8no54-3ddl8dIjie3d0XtAbXeHa82qhBnua-5unTqo/edit' },
  { label: 'Letter to NASA', url: 'https://docs.google.com/document/d/12Ab5unbupMmcMJF6Uqk6tp48Cd6ZleZpp4hFE0OcCRI/edit' },
  { label: 'The Letters', url: 'https://drive.google.com/drive/folders/1orVBAgfNdSjG0vDOvVMgJx8nkKIVOJ_O' },
  { label: "NASA's Fiscal Year 2027 Budget Request", url: 'https://drive.google.com/file/d/1aPYZer0mP3bTIebk0ZQCUnSXy3lWcQ7V/view' },
  { label: 'FAA Reauthorization Act of 2024', url: 'https://transportation.house.gov/uploadedfiles/faa_reauthorization_act_of_2024.pdf' },
  { label: 'FAA Hydrogen-Fueled Aircraft Safety and Certification Roadmap 2024', url: 'https://www.faa.gov/aircraft/air_cert/step/disciplines/propulsion_systems/hydrogen-fueled_aircraft_roadmap' },
  { label: 'FAA Hydrogen Aviation Working Group (HAWG)', url: 'https://www.faa.gov/regulationspolicies/rulemaking/committees/documents/hydrogen-aviation-working-group-hawg-tasking' },
  { label: 'NASA Reauthorization Act of 2026', url: 'https://www.congress.gov/119/bills/hr7273/BILLS-119hr7273ih.pdf' },
  { label: 'White Paper: Evaluating readiness for hydrogen in the United States aviation industry from a policy lens', url: 'https://drive.google.com/file/d/1jDSv2B6Qzq-jdRNOzy0T4-gxI3ORyBog/view' },
  {
    label: 'VFS Case Study — Mike Hirschberg',
    children: [
      { label: 'Future Vertical Lift Overview', url: 'https://legacy.vtol.org/what-we-do/advocacy/future-vertical-lift/future-vertical-lift' },
      { label: 'JMR Technology Demonstration Update: The Road to Future Vertical Lift', url: 'https://legacy.vtol.org/files/dmfile/JMR_Intro-Vertiflite.pdf' },
      { label: 'Save NASA Science returns to Capitol Hill', url: 'https://www.planetary.org/articles/save-nasa-science-returns-to-capitol-hill' },
    ],
  },
]
