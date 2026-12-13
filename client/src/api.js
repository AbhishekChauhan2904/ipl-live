// `store` is null when localStorage is unavailable (e.g. tests on newer Node versions)
const store = (() => {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem
      ? localStorage
      : null;
  } catch {
    return null;
  }
})();

let token = store ? store.getItem("token") : null;

export const setToken = (t) => {
  token = t;
  if (store) t ? store.setItem("token", t) : store.removeItem("token");
};

export const getToken = () => token;

export async function api(path, { method = "GET", body } = {}) {
  const r = await fetch("/api" + path, {
    method,
    body: body && JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
  });
  if (r.status === 204) return null;
  const data = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(new Error(data.error || "Request failed"), {
      status: r.status,
    });
  return data;
}