export interface AuditLog {
  action: string;
  resource: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
