const BASE_URL = "/api";

async function readError(response) {
  if (response.status === 401) {
    localStorage.removeItem("currentUser");
    window.location.assign("/login");
  }
  const text = await response.text();
  try {
    const data = JSON.parse(text);
    return data.message || text;
  } catch (error) {
    return text || `HTTP error! Status: ${response.status}`;
  }
}

async function fetchModel(url) {
  const response = await fetch(BASE_URL + url, { credentials: "include" });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  const result = await response.json();
  return result;
}

async function postModel(url, body) {
  const isForm = body instanceof FormData;
  const response = await fetch(BASE_URL + url, {
    method: "POST",
    credentials: "include",
    headers: isForm ? undefined : { "Content-Type": "application/json" },
    body: isForm ? body : JSON.stringify(body || {}),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  const result = await response.json();
  return result;
}

export { BASE_URL, postModel };
export default fetchModel;
