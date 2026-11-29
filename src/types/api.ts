export type UserRole = "USER" | "OFFICER" | "ADMIN";

export type ComplaintStatus =
  | "SUBMITTED"
  | "ACKNOWLEDGED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export type Severity = "LOW" | "MEDIUM" | "HIGH";

export interface UserResponseDTO {
  userId: string;
  userName: string;
  phoneNumber: string;
  emailId: string;
  profileUrl: string | null;
  role: UserRole;
  enabled: boolean;
  departmentId: string | null;
  departmentName: string | null;
  wardId: string | null;
  wardName: string | null;
}

export interface AuthResponseDTO {
  token: string;
  refreshToken: string;
  expiresInMs: number;
  refreshExpiresInMs: number;
  user: UserResponseDTO;
}

export interface CategoryResponseDTO {
  categoryId: string;
  name: string;
  icon: string | null;
  defaultSlaHours: number;
  departmentId: string | null;
  departmentName: string | null;
}

export interface DepartmentResponseDTO {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
}

export interface WardResponseDTO {
  id: string;
  name: string;
  city: string;
  state: string;
  councillorName: string | null;
  councillorContact: string | null;
}

export interface ComplaintResponseDTO {
  complaintId: string;
  title: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  status: ComplaintStatus;
  severity: Severity;
  categoryId: string;
  categoryName: string;
  userId: string;
  userName: string;
  assignedOfficerId: string | null;
  assignedOfficerName: string | null;
  wardId: string | null;
  wardName: string | null;
  upvoteCount: number;
  upvotedByMe: boolean;
  imageUrl: string | null;
  resolutionImageUrl: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string | null;
  resolvedAt: string | null;
  rating: number | null;
  feedback: string | null;
}

export interface ComplaintCommentResponseDTO {
  commentId: string;
  complaintId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
}

export interface ComplaintStatusHistoryResponseDTO {
  id: string;
  complaintId: string;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  changedById: string;
  changedByName: string;
  changedByRole: UserRole;
  note: string | null;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
}

export interface DashboardStatsResponseDTO {
  scope: "ALL" | "ASSIGNED";
  totalComplaints: number;
  openComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  rejectedComplaints: number;
  overdueComplaints: number;
  totalUsers: number;
  totalOfficers: number;
  averageRating: number | null;
  complaintsByStatus: Record<string, number>;
  complaintsByCategory: Record<string, number>;
  complaintsBySeverity: Record<string, number>;
}
