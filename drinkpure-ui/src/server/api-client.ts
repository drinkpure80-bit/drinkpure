export class ApiError extends Error {
  readonly statusCode: number;

  constructor(status: number, message: string) {
    super(message);
    this.statusCode = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: { token?: string; body?: object } = {},
): Promise<T> {
  const endpoint = process.env["DRINKPURE_API_URL"];
  const key = process.env["DRINKPURE_INTERNAL_API_KEY"];
  if (!endpoint || !key || key.length < 32)
    throw new ApiError(503, "DrinkPure API is not configured.");

  let response: Response;
  try {
    response = await fetch(new URL(path, endpoint), {
      method: options.body ? "POST" : "GET",
      headers: {
        "x-drinkpure-key": key,
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(18_000),
    });
  } catch {
    throw new ApiError(503, "DrinkPure API could not be reached.");
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(response.status, detail?.message ?? "The request could not be completed.");
  }
  return response.json() as Promise<T>;
}
