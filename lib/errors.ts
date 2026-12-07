/** Lấy thông điệp lỗi an toàn từ giá trị `unknown` trong khối catch. */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const { message } = err as { message: unknown };
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
}

/** Lấy mã lỗi (Firestore / gRPC) từ giá trị `unknown`. */
export function getErrorCode(err: unknown): string | number | undefined {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const { code } = err as { code: unknown };
    if (typeof code === 'string' || typeof code === 'number') return code;
  }
  return undefined;
}
