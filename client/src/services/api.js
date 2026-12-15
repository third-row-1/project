const BASE_URL = import.meta.env.VITE_API_URL;

async function request(endpoint, method, data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    const isPublic = ['/auth/login', '/auth/register', '/health'].includes(endpoint);

    if (!isPublic) {
        const token = localStorage.getItem('token');

        if (token) {
            options.headers.Authorization = `Bearer ${token}`;
        }
    }

    if (data !== null) {
        options.body = JSON.stringify(data);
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

export function get(endpoint) {
    return request(endpoint, 'GET');
}

export function getById(endpoint, id) {
    return request(`${endpoint}/${id}`, 'GET');
}

export function post(endpoint, data) {
    return request(endpoint, 'POST', data);
}

export function put(endpoint, id, data) {
    return request(`${endpoint}/${id}`, 'PUT', data);
}

export function patch(endpoint, id, data) {
    return request(`${endpoint}/${id}`, 'PATCH', data);
}

export function deleteRequest(endpoint, id) {
    return request(`${endpoint}/${id}`, 'DELETE');
}