const MESSAGES = {
  400: "De invoer klopt niet. Controleer de velden.",
  401: "Je bent niet ingelogd. Log in om dit te doen.",
  403: "Je bent wel ingelogd, maar je rol mag dit niet. Alleen een Editor of Admin mag dit.",
  404: "Dit item bestaat niet (meer).",
};

export class ApiError extends Error {
  constructor(status, body) {
    super(MESSAGES[status] ?? "De server reageert niet goed. Probeer het later opnieuw.");
    this.status = status;
    this.body = body;
    this.fieldErrors = getFieldErrors(body);
  }
}

// maakt van { Title: ["fout"] } uit C# het object { title: "fout" } voor React
function getFieldErrors(body) {
  const result = {};
  for (const name in body?.errors) {
    result[name[0].toLowerCase() + name.slice(1)] = body.errors[name][0];
  }
  return result;
}

export async function apiRequest(path, method = "GET", data) {
  const response = await fetch("/api" + path, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const isJson = response.headers.get("Content-Type")?.includes("json");
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(response.status, body);
  }
  return body;
}
