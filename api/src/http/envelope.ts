export type ApiSuccess<TData, TMeta = Record<string, unknown>> = {
  success: true;
  data: TData;
  meta?: TMeta;
};

export type ApiError = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

export type ApiEnvelope<TData, TMeta = Record<string, unknown>> =
  | ApiSuccess<TData, TMeta>
  | ApiError;

export function successEnvelope<TData, TMeta = Record<string, unknown>>(
  data: TData,
  meta?: TMeta
): ApiSuccess<TData, TMeta> {
  return meta === undefined ? { success: true, data } : { success: true, data, meta };
}

export function errorEnvelope(code: string, message: string): ApiError {
  return {
    success: false,
    error: {
      code,
      message
    }
  };
}
