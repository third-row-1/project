import { get, post } from './api';

export function getAllProducts(token) {
    return get('/products',token);
}

export function createProduct(product) {
    return post('/products', product);
}
