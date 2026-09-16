
types_to_append = """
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
"""

with open("src/types/index.ts", "a") as f:
    f.write(types_to_append)
print("Types appended successfully.")

