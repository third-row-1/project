const BASE_URL = import.meta.env.VITE_API_URL;

async function request(endpoint, method, data = null, token = null, signal) {
  const isFormData = data instanceof FormData;

  const options = {
    method,
    signal,
    headers: {
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  };
  const isPublic = ['/auth/login','/auth/google', '/auth/register','/auth/forgot-password','/auth/verify-reset-code','/auth/reset-password', '/health'].includes(endpoint);

//   const isPublic = ["/auth/login", "/auth/register", "/health"].includes(
//     endpoint
//   );

  if (!isPublic && token) {
    options.headers.Authorization = `Bearer ${token}`;
  }

  if (data !== null) {
    options.body = isFormData ? data : JSON.stringify(data);
  }
  const response = await fetch(`${BASE_URL}${endpoint}`, options);




  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    const error = new Error(errorData?.message || `Error: ${response.status}`);

    error.status = response.status;
    error.code = errorData?.error;

    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function get(endpoint, token) {
  return request(endpoint, "GET", null, token);
}

export function getById(endpoint, id, token, signal) {
  return request(`${endpoint}/${id}`, "GET", null, token, signal);
}

export function openEventStream(endpoint, token, signal) {
  return fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Accept: "text/event-stream",
      Authorization: `Bearer ${token}`,
    },
    signal,
  });
}

export function post(endpoint, data, token) {
  return request(endpoint, "POST", data, token);
}

export function put(endpoint, data, token) {
  return request(endpoint, "PUT", data, token);
}

export function patch(endpoint, data, token) {
  return request(endpoint, "PATCH", data, token);
}

export function deleteRequest(endpoint, token) {
  return request(endpoint, "DELETE", null, token);
}
