export interface EmailRequest {
  email: string;
}

export interface VerifyRequest {
  email: string;
  code: string;
}

export interface VerifyResponse {
  token: string;
  user: { id: string; email: string };
}

export interface SyncRequest {
  since: string;
  changes?: unknown[];
}

export interface SyncResponse {
  serverChanges: unknown[];
  serverTime: string;
  conflicts: unknown[];
  accepted: string[];
}

export interface ErrorResponse {
  error: string;
  message: string;
}
