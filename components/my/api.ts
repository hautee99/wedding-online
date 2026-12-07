export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      ...(body instanceof FormData ? { body } : body !== undefined ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}),
    });
  } catch {
    throw new ApiError('Mất mạng. Nội dung bạn gõ vẫn còn, nối mạng rồi thử lại nhé.', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) throw new ApiError(data?.message || 'Chưa làm được, bạn thử lại nhé.', res.status);
  return data.data as T;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Chưa làm được, bạn thử lại nhé.');
