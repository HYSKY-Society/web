export type Instructor = {
  name: string
  role: string
  bio: string
  photo?: string // headshot in /public; initial shows when missing
}

export type OutlineSection = {
  title: string
  points: string[]
}

export type Lecture = {
  title: string
}

export type ReadingMaterial = {
  label: string
  url?: string
  children?: { label: string; url?: string }[]
}

export type Course = {
  slug: string
  title: string
  tagline: string
  image?: string
  imageAlt?: string
  externalLink?: string
  externalLandingPage?: boolean
  bannerImage?: string      // large page image when it differs from the catalog thumbnail
  workshopLanding?: boolean  // live HySky Edu workshop page (Zeffy ticket; access via Zoom email)
  buyLink: string
  listPrice?: string       // shown beside the title on About Us
  vipPrice?: string        // VIP price (60% off, HySky courses only; AIAA courses have none)
  zeffyEmbedUrl?: string   // Zeffy checkout shown in the pop-up
  zeffyMatch?: string[]    // words in the Zeffy purchase that identify this course (webhook)
  badge: string
  accent: string
  accentLight: string
  highlights: { icon: string; label: string; value: string }[]
  keyFeatures: string[]
  overview: string
  objectives: string[]
  audience: string[]
  fees: { label: string; price: string }[]
  outline: OutlineSection[]
  instructors: Instructor[]
  ceus: string
  lectures?: Lecture[]
  readingMaterials?: ReadingMaterial[]
}

export const courses: Course[] = [
  {
    slug: 'electric-and-hybrid-flight-workshop',
    listPrice: '$325',
    vipPrice: '$130',
    title: 'Electric & Hybrid Flight Workshop',
    tagline: 'Live online HySky Edu workshop, April 5, 7 & 9, 2027. From hybrid-electric architecture to power modeling and battery safety.',
    image: '/courses/electric-hybrid-flight-workshop-card.jpg',
    bannerImage: '/courses/electric-hybrid-flight-workshop.jpg',
    imageAlt: 'HySky Edu Electric and Hybrid Flight Workshop: electric aircraft with battery, hydrogen fuel cell and fan icons',
    workshopLanding: true,
    zeffyMatch: ['hybrid flight workshop'],  // Zeffy purchase → access to the buyers-only page
    buyLink: 'https://www.zeffy.com/en-US/ticketing/electric-and-hybrid-flight-workshop',
    badge: 'HySky Edu Workshop',
    accent: '#6b4fd8',
    accentLight: '#a99bf0',
    highlights: [
      { icon: '', label: 'Dates', value: 'Apr 5, 7 & 9, 2027' },
      { icon: '', label: 'Time', value: '8:00–10:00 AM Central' },
      { icon: '', label: 'Format', value: 'Live online' },
      { icon: '', label: 'Credit', value: '6 hours · 0.6 CEU/PDH' },
    ],
    keyFeatures: [],
    overview: '',
    objectives: [],
    audience: [],
    fees: [{ label: 'One ticket, all 3 sessions', price: '$325' }],
    outline: [
      { title: 'Hybrid-Electric Aviation', points: ['Mon Apr 5', 'Dr. Giusi Quartarone', 'Collins Aerospace', '/courses/electric-hybrid-flight-workshop/giusi-quartarone.jpg', 'Dr. Giusi Quartarone is a Technical Fellow at Collins Aerospace, working on motor-drive systems for hybrid-electric aircraft propulsion.'] },
      { title: 'Modeling Aircraft Power', points: ['Wed Apr 7', 'Dr. Nicholas Ingarra', 'Ingarra Engineering', '/courses/electric-hybrid-flight-workshop/nick-ingarra-headshot.jpg', 'Dr. Nicholas Ingarra holds a PhD focused on batteries and fuel cells and is a licensed PE with over 20 years of experience in energy-system modeling.'] },
      { title: 'Battery Safety for Flight', points: ['Fri Apr 9', 'Dr. Changmin Cao', 'Collins Aerospace', '/courses/electric-hybrid-flight-workshop/changmin-cao-headshot.jpg', 'Dr. Changmin Cao is a Technical Fellow at Collins Aerospace, specializing in thermal-fluid systems, fire dynamics, and multiphysics modeling.'] },
    ],
    instructors: [],
    ceus: '6 hours · 0.6 CEU/PDH',
  },
  {
    slug: 'h2-aircraft-certification',
    listPrice: '$500',
    vipPrice: '$200',
    title: 'H2 Aircraft Certification Course',
    tagline: 'The first comprehensive course dedicated to certification of hydrogen-powered aircraft — built for industry professionals and regulators.',
    image: '/courses/h2-aircraft-certification.jpg',
    imageAlt: 'H2 Aircraft Certification online short course featuring a hydrogen electric aircraft',
    buyLink: 'https://www.zeffy.com/en-US/ticketing/h2-aircraft-certification-course',
    zeffyEmbedUrl: 'https://www.zeffy.com/en-US/embed/ticketing/h2-aircraft-certification-course',
    zeffyMatch: ['h2 aircraft', 'certification'],
    badge: 'Certification',
    accent: '#6b4fd8',
    accentLight: '#a99bf0',
    highlights: [
      { icon: '⏱️', label: 'Duration', value: '3 Weeks' },
      { icon: '🎓', label: 'Classes', value: '6 Classes' },
      { icon: '🕐', label: 'Total Hours', value: '12 Hours' },
      { icon: '📜', label: 'Certificate', value: 'Included' },
    ],
    keyFeatures: [
      'Available on-demand — learn at your own pace',
      'First comprehensive course on hydrogen aircraft certification',
      'Certificate of Completion from HySky Society',
      '12 classroom hours / 1.2 CEU / 12 PDH',
    ],
    overview: `The Hydrogen Aircraft Certification Short Course provides a comprehensive foundation in the regulatory, technical, and operational pathways required for certifying hydrogen-powered aircraft. Covering propulsion, storage, safety, airworthiness, and policy, this program equips students to navigate certification frameworks across major global regulators including the FAA, EASA, and Transport Canada.

This training is essential for aircraft developers, compliance leads, regulators, airports, hydrogen producers, and anyone preparing for the future of zero-emission flight.`,
    objectives: [
      'Understand hydrogen aircraft certification foundations across FAA, EASA, and Transport Canada',
      'Assess certification requirements for electric and fuel cell propulsion systems',
      'Evaluate safety and compliance challenges in LH₂ storage and fuel systems',
      'Identify operational certification requirements including ground handling and MRO',
      'Apply continuous airworthiness and licensing principles to hydrogen aircraft',
      'Examine global standards and policy roadmaps for hydrogen aviation',
    ],
    audience: [
      'Aircraft developers and certification specialists',
      'Compliance and regulatory leads',
      'Regulators and policymakers (FAA, EASA, Transport Canada, etc.)',
      'Airports and infrastructure planners',
      'Hydrogen producers and refueling station operators',
      'Maintenance, repair, and overhaul (MRO) professionals',
      'Pilots, engineers, and managers seeking certification literacy',
      'Anyone preparing for zero-emission flight',
    ],
    fees: [
      { label: 'HySky Member Price', price: '$200 USD' },
      { label: 'Non-Member Price', price: '$500 USD' },
    ],
    outline: [
      {
        title: 'Intro to Regulations and Standards Developments (US Focus)',
        points: [
          'Basics of aircraft certification',
          'Current hydrogen standards developments',
          'FAA rules on powered-lift, LSA, and UAS',
          'Comparing FAA, EASA, and CAA approaches',
          'Role of SAE and EuroCAE in standards development',
        ],
      },
      {
        title: 'Certification of Electric and Fuel Cell Propulsion Systems',
        points: [
          'Why electric and fuel cell propulsion?',
          'Regulatory challenges and approaches',
          'FAA vs. EASA comparison',
          'Examples in fixed-wing and rotorcraft',
        ],
      },
      {
        title: 'Certification Foundations and Regulatory Framework (Canadian Focus)',
        points: [
          'Airworthiness overview — history and purpose',
          'Type vs. product certification',
          'Canadian regulatory structure: Aeronautics Act, CARs, AWM',
          'Foreign validation and bilaterals',
          'Applying the framework to hydrogen systems',
        ],
      },
      {
        title: 'Introduction to Hydrogen Storage and Fuel Supply on Aircraft',
        points: [
          'Hydrogen storage and fuel supply (gas and liquid)',
          'Design parameters and failure modes',
          'FAA/EASA/CAA regulations on hydrogen storage',
        ],
      },
      {
        title: 'Ground Handling and Operational Certification',
        points: [
          'Hydrogen aircraft ground handling safety',
          'Fueling infrastructure and operational requirements',
          'Certification pathways and regulatory standards',
          'Staff training and competence requirements',
        ],
      },
      {
        title: 'Continuing Airworthiness, MRO, and Licensing',
        points: [
          'Continuous airworthiness for hydrogen propulsion',
          'Hydrogen-specific hazards and infrastructure',
          'MRO strategies for hydrogen systems',
          'Training and upskilling for personnel',
        ],
      },
      {
        title: 'Standardization and Future Policy Directions',
        points: [
          'Role of standardization in hydrogen aviation',
          'Key international organizations and regulators',
          'Policy influence on adoption and certification',
          'Harmonizing global standards',
          'Contribution to decarbonization goals',
        ],
      },
    ],
    instructors: [
      {
        photo: '/courses/h2-aircraft-certification/danielle-mclean.jpg',
        name: 'Danielle McLean',
        role: 'CEO & Founder, HySky Society',
        bio: 'Aerospace engineer and entrepreneur, Danielle founded HySky Society to decarbonize aviation with hydrogen. She created FLYING HY (the world\'s top hydrogen aviation event), the H2Hub Summit, and developed the industry\'s first short courses on hydrogen aircraft certification, working alongside regulators and industry leaders to bridge critical knowledge gaps.',
      },
      {
        photo: '/courses/h2-aircraft-certification/mike-hirschberg.jpg',
        name: 'Mike Hirschberg',
        role: 'Principal, H2 Advisors LLC | Executive Director Emeritus, Vertical Flight Society',
        bio: 'One of the world\'s foremost authorities on eVTOL and hydrogen aviation, Mike launched the first public eVTOL conference in 2014, founded the VFS H2eVTOL Council, and co-founded SAE\'s AE-5H Hydrogen Aviation Committee. He has advised NASA, FAA, DARPA, and the Pentagon, and authored "Hydrogen is a Game Changer for Vertical Flight" (Forbes, 2024).',
      },
      {
        photo: '/courses/h2-aircraft-certification/sayem-zafar.jpg',
        name: 'Dr. Sayem Zafar',
        role: 'Hydrogen & PEM Fuel Cell Propulsion Expert',
        bio: 'With 14+ years designing hydrogen fuel cell powertrains for fixed-wing UAVs, eVTOLs, and multi-rotor drones, Dr. Zafar holds a Ph.D. and has published over 20 peer-reviewed papers. His work spans hybrid solar-hydrogen UAV platforms and next-generation propulsion systems shaping the future of clean aviation.',
      },
      {
        photo: '/courses/h2-aircraft-certification/adam-bakos.jpg',
        name: 'Adam A. Bakos, P.Eng, PMP',
        role: 'Project Certification Manager, Transport Canada Civil Aviation',
        bio: 'A Professional Engineer with 15 years in aerospace, Adam specializes in airworthiness procedures, aircraft type certification, and international regulatory affairs. He holds aerospace engineering degrees from Toronto Metropolitan University, his P.Eng (2014), PMP (2016), and is a Member of the Royal Aeronautical Society. He also lectures on Aircraft Type Certification at TMU.',
      },
      {
        photo: '/courses/h2-aircraft-certification/bill-spellane.jpg',
        name: 'Bill Spellane',
        role: 'CEO, StarCube | Former COO, Alaka\'i Technologies',
        bio: 'Bill helped lead development of SKAI, a hydrogen-powered eVTOL designed for 400+ miles of range using liquid hydrogen fuel cells. At Alaka\'i, he oversaw flight testing, system integration, and early certification strategies, and continues to shape industry understanding of how hydrogen-electric propulsion systems can be certified and commercialized.',
      },
      {
        photo: '/courses/h2-aircraft-certification/eva-maleviti.jpg',
        name: 'Dr. Eva Maleviti',
        role: 'Assistant Professor, Embry-Riddle Aeronautical University',
        bio: 'Program Coordinator of the MSc in Aviation & Aerospace Sustainability at ERAU, with 14+ years of academic experience. A technical expert for ICAO\'s CORSIA scheme, IRCA-certified Lead Auditor, licensed pilot and UAS operator, and Member of the Royal Aeronautical Society. Author of two books on sustainable aviation and 15+ journal papers.',
      },
    ],
    ceus: '12 classroom hours / 1.2 CEU / 12 PDH',
  },
  {
    slug: 'h2-safety-for-aviation',
    listPrice: '$500',
    vipPrice: '$200',
    title: 'H2 Safety for Aviation',
    tagline: 'The first comprehensive training program focused on the hazards, standards, systems, and emergency practices required for safe hydrogen aviation operations.',
    image: '/courses/h2-safety-for-aviation.jpg',
    imageAlt: 'Hydrogen Safety for Aviation online short course with blue hydrogen-themed artwork',
    buyLink: 'https://www.zeffy.com/en-US/ticketing/h2-safety-for-aviation-course',
    zeffyEmbedUrl: 'https://www.zeffy.com/en-US/embed/ticketing/h2-safety-for-aviation-course',
    zeffyMatch: ['safety'],
    badge: 'Safety',
    accent: 'rgb(var(--accent-teal))',
    accentLight: 'rgb(var(--accent-soft))',
    highlights: [
      { icon: '⏱️', label: 'Duration', value: '3 Weeks' },
      { icon: '🎓', label: 'Classes', value: '6 Classes' },
      { icon: '🕐', label: 'Total Hours', value: '12 Hours' },
      { icon: '📜', label: 'Certificate', value: 'Included' },
    ],
    keyFeatures: [
      'Available on-demand — learn at your own pace',
      'Six complete lecture recordings with downloadable course slides',
      'Certificate of Completion from HySky Society',
      '12 classroom hours / 1.2 CEU / 12 PDH',
      'Built for aircraft, airport, fueling, and emergency-response teams',
    ],
    overview: `The H2 Safety for Aviation Short Course provides a complete foundation in the hazards, standards, system behaviors, and emergency practices required for safe hydrogen integration in aviation.

Developed by HySky Society, the curriculum covers hydrogen’s unique physical and chemical properties, codes and standards, detection and ventilation needs, materials and system design, storage and fueling safety, operational considerations, and emergency response strategies.

Students learn to assess and mitigate risks across LH₂, GH₂, fuel-cell systems, distribution networks, hangars, airports, and aircraft—supporting safe deployment of hydrogen-powered aviation.`,
    objectives: [
      'Explain hydrogen’s safety-related physical and chemical behavior',
      'Apply NFPA, ISO, SAE, ICAO, FAA, and EASA standards to hydrogen aviation systems',
      'Assess hazards associated with LH₂ and GH₂ storage, transfer, and distribution',
      'Evaluate detection, ventilation, electrical classification, and mitigation technologies',
      'Integrate hydrogen safety into aircraft, hangars, MRO facilities, fueling areas, and airport operations',
      'Develop emergency-response strategies for leaks, spills, fires, overpressure events, and system failures',
      'Understand future standards, R&D needs, and pathways to global policy alignment',
    ],
    audience: [
      'Anyone preparing for or interested in hydrogen aviation safety',
      'Aircraft developers and safety specialists',
      'Regulators working across FAA, EASA, ICAO, NFPA, and ISO frameworks',
      'Airport firefighters, emergency responders, and fueling operators',
      'Hydrogen producers, compliance and risk managers, and MRO professionals',
      'Engineers, pilots, and aviation leaders seeking hydrogen safety literacy',
    ],
    fees: [
      { label: 'Non-Member Price', price: '$500 USD' },
      { label: 'HySky Connect VIP Member Price', price: '$200 USD' },
      { label: 'Student Price', price: '$200 USD' },
    ],
    outline: [
      {
        title: 'Week 1 — Hydrogen Hazards, Standards & Codes',
        points: [
          'Lecture 1: Introduction to Hydrogen Hazards in Aviation',
          'Lecture 2: Standards and Codes for Hydrogen Safety',
          'NFPA, ISO, SAE, ICAO, FAA, and EASA frameworks',
        ],
      },
      {
        title: 'Week 2 — Flight Operations, Storage & Fueling',
        points: [
          'Lecture 3: Prototype Flight Operations: Safety, Risk & Readiness',
          'Lecture 4: LH₂ & GH₂ Storage, Fueling & Distribution Safety',
          'Boil-off management, transfer operations, readiness criteria, and safety gates',
        ],
      },
      {
        title: 'Week 3 — Aircraft, Airport & Emergency Safety',
        points: [
          'Lecture 5: Aircraft–Airport Hydrogen Safety Integration: Detection, Ventilation & Risk Controls',
          'Lecture 6: Aircraft Safety: Jet Fuel vs. Hydrogen',
          'Leak detection, ventilation, hazard mitigation, and operational risk controls',
        ],
      },
    ],
    lectures: [
      { title: 'Lecture 1: Introduction to Hydrogen Hazards in Aviation' },
      { title: 'Lecture 2: Standards and Codes for Hydrogen Safety' },
      { title: 'Lecture 3: Prototype Flight Operations: Safety, Risk & Readiness' },
      { title: 'Lecture 4: LH₂ & GH₂ Storage, Fueling & Distribution Safety' },
      { title: 'Lecture 5: Aircraft–Airport Hydrogen Safety Integration: Detection, Ventilation & Risk Controls' },
      { title: 'Lecture 6: Aircraft Safety: Jet Fuel vs. Hydrogen' },
    ],
    readingMaterials: [
      { label: 'Downloadable slide deck for every lecture' },
      { label: 'NFPA 2: Hydrogen Technologies Code' },
      { label: 'SAE J2601 hydrogen fueling protocols' },
      { label: 'CSA IR 3-18 hydrogen safety guidance' },
      { label: 'NASA prototype flight-test and operational safety references' },
    ],
    instructors: [
      {
        name: 'Danielle McLean',
        photo: '/courses/h2-aircraft-certification/danielle-mclean.jpg',
        role: 'CEO & Founder, HySky Society',
        bio: 'Aerospace engineer and founder of HySky Society. Danielle leads the course introduction to hydrogen hazards and connects safety principles to real aviation systems and operations.',
      },
      {
        name: 'Rex Alexander',
        photo: '/courses/h2-safety-for-aviation/rex-alexander.jpg',
        role: 'Hydrogen Codes & Standards Instructor',
        bio: 'Rex provides a practical roadmap to hydrogen safety codes and standards across production, storage, transport, refueling, airports, and aviation use cases.',
      },
      {
        name: 'Raffaele Russo',
        photo: '/courses/h2-safety-for-aviation/raffaele-russo.jpg',
        role: 'Prototype Flight Operations Instructor',
        bio: 'Raffaele teaches hazard identification, operational risk controls, readiness criteria, safety gates, and disciplined go/no-go decisions for early-stage hydrogen flight testing.',
      },
      {
        name: 'Cullen Hall',
        photo: '/courses/h2-safety-for-aviation/cullen-hall.jpg',
        role: 'Hydrogen Infrastructure Safety Instructor',
        bio: 'Cullen covers liquid and gaseous hydrogen storage, safe transfer operations, boil-off management, loss prevention, and infrastructure tradeoffs for aviation deployment.',
      },
      {
        name: 'Chris McWhinney',
        photo: '/courses/h2-safety-for-aviation/chris-mcwhinney.jpg',
        role: 'Aircraft & Airport Safety Instructor',
        bio: 'Chris focuses on leak behavior, detection, ventilation, fitting integrity, asphyxiation risk, and scalable hazard-mitigation systems for aircraft and airport environments.',
      },
      {
        name: 'Jason Damazo',
        photo: '/courses/h2-safety-for-aviation/jason-damazo.jpg',
        role: 'Aircraft Safety Instructor',
        bio: 'Jason examines the operational safety realities of hydrogen aircraft, comparing hazards and risk-management practices for conventional jet fuel and hydrogen systems.',
      },
      {
        name: 'Steve Ross',
        photo: '/courses/h2-safety-for-aviation/steve-ross.jpg',
        role: 'Adjunct Instructor, University of Cincinnati',
        bio: 'Steve has worked at GE Aerospace for more than 40 years and teaches hydrogen aviation at the University of Cincinnati. He covers hydrogen hazards in aviation: liquid and gaseous hydrogen risks, hydrogen flames, deflagration and detonation, firefighting, and purging and detection.',
      },
    ],
    ceus: '12 classroom hours / 1.2 CEU / 12 PDH',
  },
  {
    slug: 'h2-aviation-policy',
    listPrice: '$500',
    vipPrice: '$200',
    title: 'H2 Aviation Policy & Power',
    tagline: 'The first comprehensive course dedicated to federal policy strategy for hydrogen aviation — designed for industry leaders, regulators, and innovators shaping the future of zero-carbon flight.',
    image: '/courses/h2-aviation-policy-power.jpg',
    imageAlt: 'H2 Aviation Policy and Power online short course about making hydrogen aviation a federal priority',
    buyLink: 'https://www.zeffy.com/embed/ticketing/h2-aviation-policy-and-power',
    zeffyEmbedUrl: 'https://www.zeffy.com/embed/ticketing/h2-aviation-policy-and-power',
    zeffyMatch: ['policy'],
    badge: 'Policy',
    accent: '#5a3fb0',
    accentLight: '#6b4fd8',
    highlights: [
      { icon: '⏱️', label: 'Duration', value: '6 Weeks' },
      { icon: '🎓', label: 'Classes', value: '6 Classes' },
      { icon: '🕐', label: 'Total Hours', value: '12 Hours' },
      { icon: '📜', label: 'Certificate', value: 'Included' },
    ],
    keyFeatures: [
      'First comprehensive federal policy course for hydrogen aviation',
      'Certificate of Completion from HySky Society',
      '12 classroom hours / 1.2 CEU / 12 PDH',
      'Available on-demand — learn at your own pace',
      'Six complete lecture recordings on HySky Connect',
      'Instructor available by email between sessions',
    ],
    overview: `Hydrogen aviation will not scale on engineering alone. It requires federal alignment, funding architecture, regulatory coordination, and bipartisan strategy.

The Hydrogen Aviation Policy & Power Short Course provides a structured foundation in how U.S. federal systems prioritize emerging technologies — and how industry leaders can responsibly influence that process.

Developed by HySky Society, this course covers how appropriations are shaped, how agencies determine research priorities, how regulatory pathways evolve, and how coordinated industry action can move hydrogen aviation from the margins to a national priority.

Participants will gain clarity on the roles of NASA, FAA, DOE, DOT, DoD, and Congress, and will learn how to align technical progress with policy momentum.`,
    objectives: [
      'Explain how federal appropriations and budget cycles work',
      'Identify who controls funding and who controls regulation',
      'Understand the roles of NASA, FAA, DOE, DoD, and Congress',
      'Distinguish between lobbying and advocacy; what organizations are permitted to do',
      'Analyze how emerging sectors like AAM and UAS built federal momentum',
      'Evaluate when and why coordinated industry action is needed',
      'Make informed decisions about signing letters, joining coalitions, etc.',
      'Participate confidently in policy discussions within their organizations',
      'Position hydrogen aviation within national competitiveness and defense frameworks',
    ],
    audience: [
      'Anyone preparing for or interested in the federal policy landscape shaping H2 aviation',
      'Aircraft developers, propulsion companies, and aerospace executives',
      'Regulatory affairs professionals and government relations teams',
      'Leaders engaging with NASA, FAA, DOE, DoD, or Congress',
      'Hydrogen producers, infrastructure developers, and airport authorities',
      'Engineers and technical leaders seeking federal policy literacy',
      'Organizations considering participating in coordinated industry initiatives',
    ],
    fees: [
      { label: 'Non-Member Price', price: '$500 USD' },
      { label: 'HySky Connect VIP Member Price', price: '$200 USD' },
      { label: 'Student Price', price: '$200 USD' },
    ],
    outline: [],
    lectures: [
      {
        title: 'Lecture 1: What Is Public Policy? (And How It Actually Shapes Industries)',
      },
      {
        title: 'Lecture 2: Understanding Policy Gaps in Hydrogen Aviation',
      },
      {
        title: 'Lecture 3: VFS Case Study & FAA Case Study',
      },
      {
        title: 'Lecture 4: How and When to Engage with a Lobbying Firm',
      },
      {
        title: 'Lecture 5: Capstone Launch: Contacting Your Members',
      },
      {
        title: 'Lecture 6: H2 Aviation Policy & Power',
      },
    ],
    instructors: [
      {
        photo: '/courses/h2-aircraft-certification/danielle-mclean.jpg',
        name: 'Danielle McLean',
        role: 'CEO & Founder, HySky Society',
        bio: 'Aerospace engineer and entrepreneur, Danielle founded HySky Society to decarbonize aviation with hydrogen. She leads programs that unite aerospace innovators, hydrogen producers, and policymakers, and teaches how policy actually happens and the course capstone.',
      },
      {
        photo: '/courses/h2-aviation-policy/todd-solomon.jpg',
        name: 'Todd Solomon',
        role: 'Government Affairs, ZeroAvia & Capitol Suasion',
        bio: 'Todd helped get hydrogen written 52 times into the FAA Reauthorization Act of 2024. As former Head of Government Affairs for ZeroAvia and Principal of Capitol Suasion, he has spent years working with Congress, the FAA, and federal agencies to move hydrogen aviation from concept to consideration.',
      },
      {
        photo: '/courses/h2-aviation-policy/carol-bailey.jpg',
        name: 'Carol Bailey',
        role: 'Sr. Project Engineer, U.S. Army ERDC',
        bio: 'Carol teaches the defense path: how hydrogen aviation can gain support through defense programs and priorities.',
      },
      {
        photo: '/courses/h2-aircraft-certification/mike-hirschberg.jpg',
        name: 'Mike Hirschberg',
        role: 'Principal, H2 Advisors LLC',
        bio: 'After 14 years as Executive Director of the Vertical Flight Society, Mike launched H2 Advisors, a consultancy specializing in hydrogen aviation. He co-founded the H2eVTOL Council, organized the world\'s first eVTOL conference, and teaches the VFS case study.',
      },
      {
        photo: '/courses/h2-aviation-policy/ashira-beutler-greene.jpg',
        name: 'Dr. Ashira Beutler-Greene',
        role: 'Senior Manager of Aeronautics, AIAA',
        bio: 'Ashira is a Visiting Scholar at The George Washington University Space Policy Institute. Her research examines how national and regional policy frameworks shape the governance of emerging technologies in aerospace, energy, and international systems.',
      },
      {
        photo: '/courses/h2-aviation-policy/phillip-ansell.jpg',
        name: 'Dr. Phillip Ansell',
        role: 'Associate Professor of Aerospace Engineering, University of Illinois Urbana-Champaign',
        bio: 'Phillip directs the Center for Sustainable Aviation and the CHEETA center at Illinois. He is an AIAA Associate Fellow, chairs the AIAA Sustainability Integration and Outreach Committee, and received the AIAA Lawrence Sperry Award.',
      },
      {
        photo: '/courses/h2-aviation-policy/elias-waddington.jpg',
        name: 'Elias Waddington',
        role: 'PhD Candidate, Aerospace Engineering, University of Illinois',
        bio: 'Elias designs and analyzes liquid-hydrogen fuel-cell and hybrid-electric aircraft, quantifying how propulsion choices reshape configuration, performance, and life cycle emissions. He is a Boeing Sustainable Aviation Fellow.',
      },
      {
        photo: '/courses/h2-aviation-policy/jamie-panarites.jpg',
        name: 'Jamie Panarites',
        role: 'Director of Policy, ACG Advocacy',
        bio: 'Jamie represents clients across education, defense, appropriations, healthcare, agriculture, and technology policy, helping them navigate complex legislative and regulatory processes. She co-leads the firm\'s research team.',
      },
      {
        photo: '/courses/h2-aviation-policy/michael-barbera.jpg',
        name: 'Michael Barbera',
        role: 'Senior Partner, ACG Advocacy',
        bio: 'Mike oversees ACG Advocacy\'s defense and homeland security practice groups, with legislative successes in the annual National Defense Authorization Act and appropriations process. He previously served as Chief of Staff to Congressman Curt Weldon.',
      },
    ],
    ceus: '12 classroom hours / 1.2 CEU / 12 PDH',
  },
  {
    slug: 'advanced-sustainable-aviation-fuels-and-aircraft-design',
    title: 'Advanced Sustainable Aviation Fuels and Aircraft Design',
    tagline: 'A five-week joint AIAA and HySky Society course covering sustainable aviation fuels, hydrogen, hybrid-electric aircraft design, certification, safety, and airport infrastructure.',
    image: '/courses/saf-aircraft-design-course.jpg',
    imageAlt: 'AIAA and HySky Advanced Sustainable Aviation Fuels and Aircraft Design online short course',
    externalLink: 'https://aiaa.mycrowdwisdom.com/diweb/catalog/item?id=18521990',
    buyLink: 'https://aiaa.mycrowdwisdom.com/diweb/catalog/item?id=18521990',
    badge: 'Sustainable Aviation',
    accent: '#6b4fd8',
    accentLight: '#a99bf0',
    highlights: [
      { icon: '⏱️', label: 'Duration', value: '5 Weeks' },
      { icon: '🕐', label: 'Total Hours', value: '22 Hours' },
      { icon: '💻', label: 'Format', value: 'Online' },
      { icon: '📅', label: 'Dates', value: 'Oct 20 – Nov 20, 2026' },
    ],
    keyFeatures: [
      'Joint AIAA and HySky Society online short course',
      'Covers sustainable aviation fuels, hydrogen, and hybrid-electric aircraft design',
      'Includes certification, safety, and airport infrastructure',
      '11 live, two-hour sessions — mostly Tuesdays & Thursdays, 12:00 – 2:00 PM CT',
    ],
    overview: 'This advanced short course treats sustainable aviation fuels (SAF) as an integrated aircraft, propulsion, airport, supply-chain, certification, and sustainability challenge. Participants connect fuel chemistry and combustion evidence to aircraft design, operability, materials compatibility, infrastructure, life-cycle assessment, and multi-criteria decision making — building a practical framework for evaluating SAF, hydrogen, batteries, and hybrid-electric architectures across performance, payload range, durability, lifecycle climate impact, economics, and technology risk.',
    objectives: [
      'Explain how SAF composition and properties affect combustion, operability, emissions, durability, and fuel efficiency',
      'Quantify fuel and energy-carrier effects on aircraft sizing, payload-range performance, and propulsion-system integration',
      'Evaluate material compatibility, fuel-system architecture, certification pathways, supply chains, and airport infrastructure',
      'Apply conceptual design and multi-criteria methods to fuel-aware aircraft and operations decisions',
      'Interpret life-cycle assessment, carbon-intensity, sustainability certification, and chain-of-custody requirements',
    ],
    audience: [
      'Aerospace and propulsion engineers, SAF producers, and fuel-system specialists',
      'Airport and airline operations teams',
      'Sustainability and life-cycle assessment (LCA) professionals',
      'Certification and policy leaders, researchers, and advanced students',
    ],
    fees: [
      { label: 'Registration', price: 'See AIAA course page' },
    ],
    outline: [
      {
        title: 'Module 1 — SAF Combustion, Engine Integration & Fuel Efficiency',
        points: [
          'Tue, Oct 20 — SAF Combustion Fundamentals, Fuel Efficiency and Experimental Evidence (Dr. Swapnil Jagtap)',
          'Thu, Oct 22 — Engine Integration, Operability, Fuel Efficiency and Non-CO₂ Impacts (Randall Boehm)',
        ],
      },
      {
        title: 'Module 2 — Fuel-Driven Aircraft & Propulsion Design',
        points: [
          'Tue, Oct 27 — Fuel-Driven Constraints and Fuel Efficiency in Aircraft & Propulsion System Design (Dr. Swapnil Jagtap)',
          'Thu, Oct 29 — Hybrid-Electric Regional Aircraft Case Study, Fuel Efficiency and Design Trades (Dr. Matthew Clarke)',
        ],
      },
      {
        title: 'Module 3 — Fuel Properties & Certification',
        points: [
          'Tue, Nov 3 — Fuel Properties, Materials Behaviour and System-Level Implications (Dr. Bhupendra Khandelwal)',
          'Thu, Nov 5 — Design & Certification of SAF-Compatible Fuel Systems',
        ],
      },
      {
        title: 'Module 4 — Supply Chains & Airport Infrastructure',
        points: [
          'Tue, Nov 10 — SAF Supply Chains, Production Pathways and Blending Infrastructure (Dr. Bhupendra Khandelwal)',
          'Thu, Nov 12 — Airport Integration, Turnaround Operations and Cross-Border Considerations (Dr. Jasenka Rakas)',
        ],
      },
      {
        title: 'Module 5 — Design Tools & Capstone Project',
        points: [
          'Tue, Nov 17 — Tools and Methods for Fuel-Aware Aircraft Design',
          'Thu, Nov 19 — Fuel–Aircraft–Operations Co-Design Project (Dr. Bhupendra Khandelwal)',
        ],
      },
      {
        title: 'Module 6 — Sustainability & Life-Cycle Assessment',
        points: [
          'Fri, Nov 20 — Sustainability, Life-Cycle Assessment & Calculating the Carbon Intensity of Fuels (Dr. Eva Maleviti)',
        ],
      },
    ],
    instructors: [
      {
        name: 'Dr. Swapnil Jagtap',
        role: 'Assistant Professor, Low Carbon Propulsion Systems; Founding Director, FlyCLean Laboratory, University of Manchester',
        bio: 'Low-carbon propulsion, hydrogen aircraft, and model-based systems engineering.',
      },
      {
        name: 'Dr. Randall Boehm',
        role: 'Associate Research Professor, BSEL, Washington State University Tri-Cities; 20+ years at GE Aviation',
        bio: 'Gas-turbine combustion, fuel-nozzle design, and alternative fuels.',
      },
      {
        name: 'Dr. Matthew Clarke',
        role: 'Assistant Professor, University of Illinois Urbana-Champaign; Director, Laboratory for Electric Aircraft Design and Sustainability',
        bio: 'Aeroacoustics, physics-AI, and hybrid-electric propulsion.',
      },
      {
        name: 'Dr. Bhupendra Khandelwal',
        role: 'Associate Professor, The University of Alabama; Fellow, Royal Aeronautical Society',
        bio: 'Propulsion, thermodynamics, SAF combustion, emissions, and zero-emission technologies.',
      },
      {
        name: 'Dr. Jasenka Rakas',
        role: 'Senior Continuing Lecturer, UC Berkeley; Deputy Director, NEXTOR',
        bio: 'Airport systems, airspace capacity, communications reliability, and aviation operations research.',
      },
      {
        name: 'Dr. Eva Maleviti',
        role: 'Assistant Professor and MS Program Coordinator, Embry-Riddle Aeronautical University',
        bio: 'Aviation sustainability, ICAO CORSIA, EU ETS, ESG, certification, and MRO.',
      },
    ],
    ceus: '22 classroom hours',
  },
  {
    slug: 'advanced-hydrogen-aerospace-technologies-and-design',
    listPrice: '$1,145',
    title: 'Advanced Hydrogen Aerospace Technologies and Design',
    tagline: 'A 20-hour on-demand AIAA and HySky Society course covering hydrogen fundamentals, fixed-wing and eVTOL design, and airport infrastructure.',
    image: '/courses/advanced-hydrogen-aerospace-technologies-design.jpg',
    imageAlt: 'Advanced hydrogen aerospace aircraft illuminated against a black background',
    externalLink: 'https://aiaa.mycrowdwisdom.com/diweb/catalog/item?id=14691996',
    externalLandingPage: true,
    buyLink: 'https://aiaa.mycrowdwisdom.com/diweb/catalog/item?id=14691996',
    badge: 'Aerospace Technology',
    accent: 'rgb(var(--accent-teal))',
    accentLight: 'rgb(var(--accent-aqua))',
    highlights: [
      { icon: '▶️', label: 'Format', value: 'On Demand' },
      { icon: '🕐', label: 'Total Hours', value: '20 Hours' },
      { icon: '🧩', label: 'Topics', value: '4 Parts' },
      { icon: '📜', label: 'Certificate', value: 'AIAA Certificate' },
    ],
    keyFeatures: [
      'Joint AIAA and HySky Society on-demand short course',
      'Stream 20 hours of course recordings anytime',
      'Covers hydrogen and cryogenic fundamentals',
      'Explores fixed-wing, eVTOL, and airport infrastructure design',
      'AIAA Certificate of Completion included',
    ],
    overview: 'This on-demand short course presents hydrogen aerospace technology in the context of fixed-wing and eVTOL aircraft design. It covers hydrogen and cryogenic fundamentals, aircraft powertrain and integration decisions, infrastructure, airport compatibility, safety, and regulatory considerations.',
    objectives: [
      'Understand hydrogen and cryogenic fundamentals for aerospace applications',
      'Evaluate hydrogen powertrains for fixed-wing aircraft',
      'Explore hydrogen fuel-cell and hybrid-electric eVTOL design',
      'Understand airport compatibility and hydrogen infrastructure requirements',
    ],
    audience: [
      'Aerospace engineers interested in electric and hybrid-electric propulsion',
      'Electrical and mechanical engineers working with hydrogen propulsion systems',
      'Professionals developing zero-carbon VTOL aircraft, UAS, and launch vehicles',
    ],
    fees: [
      { label: 'AIAA Member Price', price: '$945 USD' },
      { label: 'Non-Member Price', price: '$1,145 USD' },
      { label: 'AIAA Student Member Price', price: '$495 USD' },
    ],
    outline: [
      { title: 'Hydrogen and Cryogenic Fundamentals', points: ['4 hours', 'Study liquid hydrogen properties and the storage, insulation, transfer, and safety decisions that affect aircraft systems.'] },
      { title: 'Hydrogen for Fixed-Wing Design', points: ['6 hours', 'Compare propulsion options and examine how fuel storage and powertrain integration affect aircraft layout, weight, and performance.'] },
      { title: 'Hydrogen-Powered eVTOL Design', points: ['8 hours', 'Explore fuel cell and battery sizing, hybrid powertrains, and the demands of vertical takeoff, cruise, and landing.'] },
      { title: 'Airport Compatibility and Hydrogen Infrastructure', points: ['2 hours', 'Consider airport fueling, ground operations, infrastructure, and the practical challenges of introducing hydrogen aircraft.'] },
    ],
    instructors: [],
    ceus: '20 hours / AIAA Certificate of Completion',
  },
]

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug)
}
