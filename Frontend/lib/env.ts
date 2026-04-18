function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function getFrontendBaseUrl() {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  if (configuredBaseUrl) {
    return trimTrailingSlash(configuredBaseUrl);
  }

  if (typeof window !== "undefined") {
    return trimTrailingSlash(window.location.origin);
  }

  return "";
}

export function getClientApiBaseUrl() {
  const localApiBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5050/api";

  if (process.env.NODE_ENV === "production") {
    const frontendBaseUrl = getFrontendBaseUrl();
    return frontendBaseUrl ? `${frontendBaseUrl}/api` : "/api";
  }

  return trimTrailingSlash(localApiBaseUrl);
}

export function getServerApiBaseUrl() {
  const localApiBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5050/api";
  const configuredBaseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  if (process.env.NODE_ENV === "production" && configuredBaseUrl) {
    return `${trimTrailingSlash(configuredBaseUrl)}/api`;
  }

  return trimTrailingSlash(localApiBaseUrl);
}

export function getApiBaseUrl() {
  return typeof window === "undefined" ? getServerApiBaseUrl() : getClientApiBaseUrl();
}
