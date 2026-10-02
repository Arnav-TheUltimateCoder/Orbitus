export const NOTIFICATION_CATEGORIES = {
  cat_alerts: "Emergency & Campus Alerts",
  cat_academics: "Academic & Exams",
  cat_attendance: "Daily Attendance & Gate Passes",
  cat_events: "Events & Extracurriculars",
  cat_admin: "Fee & Administration Notices",
} as const;

export type NotificationCategory = keyof typeof NOTIFICATION_CATEGORIES;
