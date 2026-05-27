import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "AUTH_INVALID_CREDENTIALS"
  | "YEAR_CONFIG_INVALID"
  | "UNIT_LOCKED"
  | "CONFIRM_PRECONDITION_FAILED"
  | "MAPPING_SELF_EVALUATION"
  | "MAPPING_DUPLICATE_EVALUATOR"
  | "SUBMIT_BELOW_MIN_AVERAGE"
  | "SCORE_OUT_OF_RANGE"
  | "CRITERION_INACTIVE"
  | "ALREADY_SUBMITTED"
  | "PERIOD_NOT_STARTED"
  | "PERIOD_CLOSED"
  | "UNIT_NOT_LOCKED"
  | "VERSION_CONFLICT"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR";

const STATUS: Record<string, number> = {
  AUTH_INVALID_CREDENTIALS: 401,
  YEAR_CONFIG_INVALID: 400,
  UNIT_LOCKED: 409,
  CONFIRM_PRECONDITION_FAILED: 422,
  MAPPING_SELF_EVALUATION: 422,
  MAPPING_DUPLICATE_EVALUATOR: 422,
  SUBMIT_BELOW_MIN_AVERAGE: 422,
  SCORE_OUT_OF_RANGE: 400,
  CRITERION_INACTIVE: 400,
  ALREADY_SUBMITTED: 409,
  PERIOD_NOT_STARTED: 409,
  PERIOD_CLOSED: 409,
  UNIT_NOT_LOCKED: 409,
  VERSION_CONFLICT: 409,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 400,
};

export function apiError(
  code: ApiErrorCode,
  message: string,
  details?: Record<string, unknown>,
  statusOverride?: number,
) {
  const status = statusOverride ?? STATUS[code] ?? 400;
  return NextResponse.json(
    { error: { code, message, details: details ?? {} } },
    { status },
  );
}

export function apiData<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function apiList<T>(
  data: T[],
  meta: { page: number; pageSize: number; total: number },
) {
  return NextResponse.json({ data, meta });
}
