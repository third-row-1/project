import { get, post } from './api';

export function getAllProducts() {
    return get('/products');
}

export function createProduct(product) {
    return post('/products', product);
}
