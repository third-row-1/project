const BASE_URL = import.meta.env.VITE_API_URL;


async function request(endpoint, method, data = null, token = null) {


    const options = {
        method,
        headers: {
            //'Content-Type': 'application/json',
            ...(!(data instanceof FormData) && { 'Content-Type': 'application/json' }),
            ...(token && {
                Authorization: `Bearer ${token}`
            })
        }
    };

    const isPublic = ['/auth/login', '/auth/register','/auth/forgot-password','/auth/verify-reset-code','/auth/reset-password', '/health'].includes(endpoint);

    if (!isPublic) {
        const token = localStorage.getItem('token');

        if (token) {
            options.headers.Authorization = `Bearer ${token}`;
        }
    }

    if (data !== null) {
        //options.body = JSON.stringify(data);
        options.body = data instanceof FormData ? data : JSON.stringify(data);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    if (!response.ok) {
        const error = new Error(`Error: ${response.status}`);
        error.status = response.status;
        throw error;
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export function get(endpoint, token) {
    return request(endpoint, 'GET', null, token);
}

export function getById(endpoint, id, token) {
    return request(`${endpoint}/${id}`, 'GET', null, token);
}

export function post(endpoint, data, token) {
    return request(endpoint, 'POST', data, token);
}

export function put(endpoint, data, token) {
    return request(endpoint, 'PUT', data, token);
}

export function patch(endpoint, data, token) {
    return request(endpoint, 'PATCH', data, token);
}

export function deleteRequest(endpoint, token) {
    return request(endpoint, 'DELETE', null, token);
}