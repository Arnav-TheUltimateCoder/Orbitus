export interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  scheduledTime: string;
  isCompleted: boolean;
  studentName?: string;
}

export interface BusTelemetry {
  lat: number;
  lng: number;
  speed: number; // in km/h
  heading: number; // in degrees
  nextStopIndex: number;
  delayMinutes: number;
  isOffline: boolean;
  isTripActive: boolean;
  lastSignalTime: string;
  routePath: [number, number][];
  stops: BusStop[];
}

export interface StudentPassenger {
  id: string;
  name: string;
  grade: string;
  stopName: string;
  status: "waiting" | "boarded" | "dropped";
  guardianPhone: string;
}

export interface FeeItem {
  id: string;
  title: string;
  category: "Tuition" | "Transport" | "Lab & Tech" | "Co-Curricular";
  amount: number;
  dueDate: string;
}

export interface FeeState {
  totalAmount: number;
  studentId: string;
  studentName: string;
  rollNo: string;
  grade: string;
  items: FeeItem[];
  status: "unpaid" | "pending_verification" | "settled";
  utrNumber?: string;
  verifiedAt?: string;
  upiId: string;
  merchantName: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  bloomsTaxonomy: "Recall" | "Comprehension" | "Application" | "Analysis" | "Evaluation";
}

export interface Quiz {
  id: string;
  title: string;
  subject: string;
  grade: string;
  topic: string;
  createdAt: string;
  questions: QuizQuestion[];
  assignedClass: string;
  studentScore?: number;
  totalPossible?: number;
  completedAt?: string;
  userAnswers?: Record<number, number>;
}

export interface SchoolNotice {
  id: string;
  title: string;
  category: "Urgent" | "Transit" | "Academic" | "Event";
  date: string;
  priority: "high" | "normal";
  content: string;
  author: string;
}

export interface TimetableEntry {
  period: number;
  time: string;
  subject: string;
  room: string;
  teacher: string;
  status: "completed" | "ongoing" | "upcoming";
}

export interface SchoolInstitution {
  id: string;
  name: string;
  slug: string;
  type: "school" | "college";
  city: string;
  state?: string;
  affiliation?: string;
  adminEmail: string;
  adminPassword: string;
  upiId: string;
  tagline: string;
  code?: string;
  isCustomRegistered?: boolean;
}

export type ActiveRole =
  | "landing"
  | "roles"
  | "auth"
  | "register"
  | "parent"
  | "teacher"
  | "driver"
  | "student"
  | "admin"
  | "receptionist"
  | "accountant"
  | "admissions_officer"
  | "admin_students"
  | "admin_fees"
  | "admin_teachers"
  | "admin_comms"
  | "admin_reports"
  | "admin_academics"
  | "admin_system";


// =========================================================
// PHASE 1 EXPANSION TYPES (Library, HR, Inventory, etc.)
// =========================================================

export interface Department {
  id: string;
  name: string;
  description?: string;
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  employeeCode: string;
  designation: string;
  departmentId?: string;
  joiningDate: string;
  employmentStatus: "active" | "on_leave" | "terminated" | "resigned";
  basicSalary: number;
}

export interface LibraryBook {
  id: string;
  isbn?: string;
  title: string;
  author?: string;
  publisher?: string;
  category?: string;
  totalCopies: number;
  availableCopies: number;
  locationRack?: string;
}

export interface Asset {
  id: string;
  category: string;
  name: string;
  assetCode: string;
  vendorId?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  status: "active" | "maintenance" | "disposed" | "lost";
  assignedTo?: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  purpose: string;
  hostUserId?: string;
  checkIn: string;
  checkOut?: string;
  gatePassNo: string;
  status: "active" | "completed" | "denied";
}

export interface Complaint {
  id: string;
  complaintNo: string;
  raisedBy: string;
  category: "academic" | "transport" | "facilities" | "staff" | "other";
  priority: "low" | "normal" | "high" | "critical";
  title: string;
  description: string;
  status: "open" | "investigating" | "resolved" | "closed";
  assignedTo?: string;
  resolvedAt?: string;
}
