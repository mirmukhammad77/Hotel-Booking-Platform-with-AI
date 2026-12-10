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
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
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
