/**
 * API Client for Claude DB Test Application
 * Provides wrapper functions for all backend API endpoints
 */

const API_BASE_URL = 'http://localhost:5001/api';

/**
 * Generic fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        if (error.message.includes('Failed to fetch')) {
            throw new Error('Cannot connect to server. Make sure the backend is running on http://localhost:5001');
        }
        throw error;
    }
}

// ============ Product API Functions ============

/**
 * Get all products
 */
export async function getProducts() {
    return await apiFetch('/products');
}

/**
 * Get a single product by ID
 */
export async function getProduct(id) {
    return await apiFetch(`/products/${id}`);
}

/**
 * Create a new product
 */
export async function createProduct(productData) {
    return await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify(productData),
    });
}

/**
 * Update an existing product
 */
export async function updateProduct(id, productData) {
    return await apiFetch(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
    });
}

/**
 * Delete a product
 */
export async function deleteProduct(id) {
    return await apiFetch(`/products/${id}`, {
        method: 'DELETE',
    });
}

/**
 * Get products with low stock
 */
export async function getLowStockProducts(threshold = 10) {
    return await apiFetch(`/products/low-stock?threshold=${threshold}`);
}

// ============ Order API Functions ============

/**
 * Get all orders
 */
export async function getOrders() {
    return await apiFetch('/orders');
}

/**
 * Get a single order by ID
 */
export async function getOrder(id) {
    return await apiFetch(`/orders/${id}`);
}

/**
 * Create a new order
 */
export async function createOrder(orderData) {
    return await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
    });
}

/**
 * Update order status
 */
export async function updateOrderStatus(id, status) {
    return await apiFetch(`/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
    });
}

/**
 * Delete an order
 */
export async function deleteOrder(id) {
    return await apiFetch(`/orders/${id}`, {
        method: 'DELETE',
    });
}

/**
 * Get orders by customer email
 */
export async function getOrdersByCustomer(email) {
    return await apiFetch(`/orders/by-customer?email=${encodeURIComponent(email)}`);
}

// ============ Statistics API Functions ============

/**
 * Get aggregate statistics
 */
export async function getStats() {
    return await apiFetch('/stats');
}

// ============ Health Check ============

/**
 * Check API health
 */
export async function healthCheck() {
    return await apiFetch('/health');
}
