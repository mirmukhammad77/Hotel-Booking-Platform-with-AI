export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function postJson(
  baseUrl: string,
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  return requestJson(baseUrl, path, {
    method: "POST",
    body: JSON.stringify(body),
    signal,
  });
}

export async function getJson(
  baseUrl: string,
  path: string,
  signal?: AbortSignal,
): Promise<unknown> {
  return requestJson(baseUrl, path, { method: "GET", signal });
}

async function requestJson(
  baseUrl: string,
  path: string,
  options: RequestInit,
): Promise<unknown> {
  const timeout = AbortSignal.timeout(15000);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        Accept: "application/json",
      },
      signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (timeout.aborted)
      throw new ApiError(
        "This is taking longer than expected. Please try again.",
        408,
      );
    throw new ApiError(
      "We couldn’t connect. Check your connection and try again.",
      0,
    );
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    // The current API returns a generic 500 for invalid login credentials.
    // Never display server internals in the browser.
    if (response.status >= 500)
      throw new ApiError(
        "We couldn’t complete your request. Please try again.",
        response.status,
      );
    const message =
      data && typeof data === "object" && "message" in data
        ? data.message
        : undefined;
    const messages = Array.isArray(message)
      ? message.filter((item): item is string => typeof item === "string")
      : [];
    throw new ApiError(
      typeof message === "string"
        ? message
        : messages.join(" ") || "Something went wrong. Please try again.",
      response.status,
    );
  }
  return data;
}
