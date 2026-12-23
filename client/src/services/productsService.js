import { get, post } from './api';

export function getAllProducts(token) {
    return get('/products',token);
}

export function createProduct(product,token) {
    return post('/products', product,token);
}

// שליפת קטגוריות
export function getProductCategories(token) {
    return get('/categories', token);
  }
  //שליפת unit
  export function getProductUnits(token) {
    return get('/units', token);
  }