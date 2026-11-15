import { BusStop, BusTelemetry, FeeState, Quiz, SchoolInstitution, SchoolNotice, StudentPassenger, TimetableEntry } from "@/types";

// Realistic route coordinates around Indiranagar / Koramangala tech hub
export const ROUTE_WAYPOINTS: [number, number][] = [
  [12.9290, 77.6210], // Depot / Start Point
  [12.9305, 77.6230],
  [12.9320, 77.6255],
  [12.9340, 77.6278], // Stop 1: Koramangala 4th Block
  [12.9350, 77.6300],
  [12.9360, 77.6325],
  [12.9380, 77.6345], // Stop 2: Sony World Junction
  [12.9405, 77.6360],
  [12.9430, 77.6375],
  [12.9460, 77.6395], // Stop 3: Indiranagar 100ft Rd
  [12.9490, 77.6408],
  [12.9525, 77.6420],
  [12.9565, 77.6438], // Stop 4: Defence Colony (Aarav's Stop)
  [12.9600, 77.6450],
  [12.9635, 77.6465],
  [12.9660, 77.6478],
  [12.9690, 77.6495], // Stop 5: Green Valley Central Campus (School)
];

export const INITIAL_STOPS: BusStop[] = [
  {
    id: "stop-1",
    name: "Koramangala 4th Block",
    lat: 12.9340,
    lng: 77.6278,
    scheduledTime: "07:35 AM",
    isCompleted: false,
    studentName: "Ananya Iyer",
  },
  {
    id: "stop-2",
    name: "Sony World Junction",
    lat: 12.9380,
    lng: 77.6345,
    scheduledTime: "07:44 AM",
    isCompleted: false,
    studentName: "Rohan Varma",
  },
  {
    id: "stop-3",
    name: "Indiranagar 100ft Road",
    lat: 12.9460,
    lng: 77.6395,
    scheduledTime: "07:53 AM",
    isCompleted: false,
    studentName: "Meera Patel",
  },
  {
    id: "stop-4",
    name: "Defence Colony (Pickup Point)",
    lat: 12.9565,
    lng: 77.6438,
    scheduledTime: "08:05 AM",
    isCompleted: false,
    studentName: "Aarav Sharma (Your Child)",
  },
  {
    id: "stop-5",
    name: "Green Valley Central Campus",
    lat: 12.9690,
    lng: 77.6495,
    scheduledTime: "08:20 AM",
    isCompleted: false,
  },
];

export const INITIAL_TELEMETRY: BusTelemetry = {
  lat: 12.9290,
  lng: 77.6210,
  speed: 34, // km/h
  heading: 48,
  nextStopIndex: 0,
  delayMinutes: 0,
  isOffline: false,
  isTripActive: false,
  lastSignalTime: "Just now",
  routePath: ROUTE_WAYPOINTS,
  stops: INITIAL_STOPS,
};

export const INITIAL_STUDENTS: StudentPassenger[] = [
  {
    id: "stu-1",
    name: "Ananya Iyer",
    grade: "Grade 9-A",
    stopName: "Koramangala 4th Block",
    status: "waiting",
    guardianPhone: "+91 98450 11223",
  },
  {
    id: "stu-2",
    name: "Rohan Varma",
    grade: "Grade 9-B",
    stopName: "Sony World Junction",
    status: "waiting",
    guardianPhone: "+91 98450 44556",
  },
  {
    id: "stu-3",
    name: "Meera Patel",
    grade: "Grade 9-A",
    stopName: "Indiranagar 100ft Road",
    status: "waiting",
    guardianPhone: "+91 98450 77889",
  },
  {
    id: "stu-4",
    name: "Aarav Sharma",
    grade: "Grade 9-B",
    stopName: "Defence Colony",
    status: "waiting",
    guardianPhone: "+91 98450 99001",
  },
  {
    id: "stu-5",
    name: "Devika Nair",
    grade: "Grade 10-A",
    stopName: "HAL 2nd Stage",
    status: "boarded",
    guardianPhone: "+91 98450 22334",
  },
  {
    id: "stu-6",
    name: "Kabir Mehta",
    grade: "Grade 10-B",
    stopName: "Old Airport Road",
    status: "waiting",
    guardianPhone: "+91 98450 33445",
  },
  {
    id: "stu-7",
    name: "Saanvi Kulkarni",
    grade: "Grade 9-B",
    stopName: "Koramangala 5th Block",
    status: "boarded",
    guardianPhone: "+91 98450 55667",
  },
  {
    id: "stu-8",
    name: "Aditya Deshmukh",
    grade: "Grade 8-A",
    stopName: "Domlur Flyover",
    status: "waiting",
    guardianPhone: "+91 98450 66778",
  },
];

export const INITIAL_FEE_STATE: FeeState = {
  totalAmount: 35500,
  studentId: "STU-2026-9B-042",
  studentName: "Aarav Sharma",
  rollNo: "18",
  grade: "Grade 9-B",
  status: "unpaid",
  upiId: "orbitus.greenvalley@sbi",
  merchantName: "Green Valley Public School",
  items: [
    {
      id: "fee-1",
      title: "Term 2 Tuition & Faculty Fee",
      category: "Tuition",
      amount: 28500,
      dueDate: "30 Sept 2026",
    },
    {
      id: "fee-2",
      title: "GPS Transit & Bus Logistics (Route 14)",
      category: "Transport",
      amount: 4200,
      dueDate: "30 Sept 2026",
    },
    {
      id: "fee-3",
      title: "STEM AI Lab & Cloud Sandbox Fee",
      category: "Lab & Tech",
      amount: 2800,
      dueDate: "30 Sept 2026",
    },
  ],
};

export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: "quiz-bio-1",
    title: "Cellular Respiration & ATP Synthase",
    subject: "Biology",
    grade: "Grade 9",
    topic: "Chapter 6: Life Processes & Bioenergetics",
    createdAt: "Today, 08:30 AM",
    assignedClass: "Grade 9-B",
    questions: [
      {
        id: "q-1",
        question: "Where does the electron transport chain take place in eukaryotic cells?",
        options: [
          "Outer mitochondrial membrane",
          "Inner mitochondrial membrane (cristae)",
          "Mitochondrial matrix",
          "Cytoplasm"
        ],
        correctAnswer: 1,
        explanation: "The electron transport chain occurs along the folded inner mitochondrial membrane (cristae), which creates a proton gradient across the intermembrane space.",
        bloomsTaxonomy: "Recall"
      },
      {
        id: "q-2",
        question: "What is the primary proton motive force driving the phosphorylation of ADP to ATP?",
        options: [
          "Direct chemical substrate cleavage",
          "Electrochemical gradient across the inner membrane",
          "Thermal dissipation from Krebs cycle",
          "Passive cytoplasmic diffusion"
        ],
        correctAnswer: 1,
        explanation: "The accumulation of hydrogen ions in the intermembrane space creates a steep electrochemical gradient that turns ATP synthase rotors.",
        bloomsTaxonomy: "Comprehension"
      },
      {
        id: "q-3",
        question: "If a chemical agent inhibits Cytochrome C Oxidase, what will be the immediate downstream consequence?",
        options: [
          "Oxygen reduction to water halts and ATP synthesis collapses",
          "Glycolysis accelerates with zero lactic acid formation",
          "Krebs cycle immediately triples NADH production",
          "Proton gradient reverses without membrane damage"
        ],
        correctAnswer: 0,
        explanation: "Cytochrome C Oxidase transfers electrons to molecular oxygen (the terminal electron acceptor). Inhibiting it blocks electron flow, stopping ATP generation.",
        bloomsTaxonomy: "Analysis"
      }
    ]
  },
  {
    id: "quiz-phy-1",
    title: "Newtonian Kinematics & Momentum Conservation",
    subject: "Physics",
    grade: "Grade 9",
    topic: "Chapter 9: Force and Laws of Motion",
    createdAt: "Yesterday",
    assignedClass: "Grade 9-B",
    questions: [
      {
        id: "pq-1",
        question: "According to Newton's Second Law, the rate of change of momentum is directly proportional to:",
        options: [
          "The applied unbalanced force",
          "The object's total displacement",
          "The friction of the contact surface",
          "The gravitational potential energy"
        ],
        correctAnswer: 0,
        explanation: "Newton's second law states that F = dp/dt. The force applied is directly proportional to the rate of change of momentum.",
        bloomsTaxonomy: "Recall"
      },
      {
        id: "pq-2",
        question: "A 1200 kg vehicle moving at 20 m/s collides with an identical stationary vehicle and they lock together. What is their combined final velocity?",
        options: [
          "5 m/s",
          "10 m/s",
          "15 m/s",
          "20 m/s"
        ],
        correctAnswer: 1,
        explanation: "By conservation of linear momentum: m1*v1 + m2*v2 = (m1 + m2)*vf. Here (1200 * 20 + 0) = (2400) * vf => vf = 24000 / 2400 = 10 m/s.",
        bloomsTaxonomy: "Application"
      }
    ]
  }
];

export const INITIAL_NOTICES: SchoolNotice[] = [
  {
    id: "notice-1",
    title: "Route 14 Live Bus GPS Enabled",
    category: "Transit",
    date: "14 Sept 2026",
    priority: "high",
    content: "Route 14 bus is now broadcasting live GPS updates. Parents can track arrival times, speed, and stops in real time through the Orbitus portal.",
    author: "Transport Supervisor"
  },
  {
    id: "notice-2",
    title: "Inter-School Science Olympiad Selection",
    category: "Academic",
    date: "12 Sept 2026",
    priority: "normal",
    content: "Grade 9 and 10 students can register for preliminary rounds with Mrs. Nandini in the STEM lab before Friday.",
    author: "Head of Science Dept"
  },
  {
    id: "notice-3",
    title: "Term 2 Zero-Fee UPI Payment Window Open",
    category: "Urgent",
    date: "10 Sept 2026",
    priority: "high",
    content: "Direct UPI payment gateway is active with zero transaction surcharge. Please complete pending term dues by Sept 30.",
    author: "Accounts Bureau"
  }
];

export const INITIAL_TIMETABLE: TimetableEntry[] = [
  {
    period: 1,
    time: "08:30 - 09:15",
    subject: "Advanced Mathematics",
    room: "Room 204",
    teacher: "Dr. K. Ramanathan",
    status: "completed"
  },
  {
    period: 2,
    time: "09:20 - 10:05",
    subject: "Cellular Biology",
    room: "Bio Lab 2",
    teacher: "Mrs. Nandini Rao",
    status: "ongoing"
  },
  {
    period: 3,
    time: "10:15 - 11:00",
    subject: "World History & Civics",
    room: "Room 204",
    teacher: "Mr. David Sen",
    status: "upcoming"
  },
  {
    period: 4,
    time: "11:05 - 11:50",
    subject: "Applied Physics",
    room: "Physics Lab 1",
    teacher: "Dr. Ananya Sen",
    status: "upcoming"
  },
  {
    period: 5,
    time: "12:30 - 01:15",
    subject: "Computer Science (Python & AI)",
    room: "Turing Lab",
    teacher: "Prof. Vikas Gupta",
    status: "upcoming"
  }
];

export const DEMO_SCHOOLS: SchoolInstitution[] = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "MAD School",
    slug: "mad-school",
    type: "school",
    city: "Pune",
    state: "Maharashtra",
    affiliation: "Creative Innovation Board / CBSE",
    adminEmail: "admin@madschool.orbitus",
    adminPassword: "OrbitusTest!2026",
    code: "MAD-2026",
    upiId: "orbitus.madschool@axisbank",
    tagline: "Creative Learning & Digital Innovation Hub",
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Green Valley Public School",
    slug: "green-valley",
    type: "school",
    city: "Pune",
    state: "Maharashtra",
    affiliation: "CBSE Affiliated Senior Secondary",
    adminEmail: "admin@greenvalley.orbitus",
    adminPassword: "4209",
    code: "GVPS-108",
    upiId: "orbitus.greenvalley@sbi",
    tagline: "CBSE Certified Model Smart School",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    name: "Delhi Public School",
    slug: "delhi-public-school",
    type: "school",
    city: "Bangalore",
    state: "Karnataka",
    affiliation: "CBSE / Cambridge International",
    adminEmail: "admin@dps.orbitus",
    adminPassword: "4209",
    code: "DPS-BLR-04",
    upiId: "orbitus.dps@icici",
    tagline: "Excellence in Holistic Digital Education",
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    name: "Ryan International Academy",
    slug: "ryan-intl",
    type: "school",
    city: "Mumbai",
    state: "Maharashtra",
    affiliation: "ICSE / IB World School",
    adminEmail: "admin@ryan.orbitus",
    adminPassword: "4209",
    code: "RYAN-MUM-12",
    upiId: "orbitus.ryan@hdfc",
    tagline: "Empowering Next-Gen Global Leaders",
  },
];

