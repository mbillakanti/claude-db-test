"""
API routes for products and orders management.
Defines RESTful endpoints for CRUD operations and queries.
"""
from flask import Blueprint, request, jsonify
from sqlalchemy import func
from database import get_session
from models import Product, Order, OrderItem

api = Blueprint('api', __name__)


# ============ Product Routes ============

@api.route('/products', methods=['GET'])
def get_products():
    """Get all products."""
    session = get_session()
    try:
        products = session.query(Product).all()
        return jsonify([p.to_dict() for p in products]), 200
    finally:
        session.close()


@api.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a single product by ID."""
    session = get_session()
    try:
        product = session.query(Product).get(product_id)
        if not product:
            return jsonify({'error': 'Product not found'}), 404
        return jsonify(product.to_dict()), 200
    finally:
        session.close()


@api.route('/products', methods=['POST'])
def create_product():
    """Create a new product."""
    session = get_session()
    try:
        data = request.get_json()

        # Validate required fields
        if not data.get('name') or not data.get('price'):
            return jsonify({'error': 'Name and price are required'}), 400

        product = Product(
            name=data['name'],
            description=data.get('description', ''),
            price=float(data['price']),
            stock=int(data.get('stock', 0))
        )

        session.add(product)
        session.commit()
        session.refresh(product)

        return jsonify(product.to_dict()), 201
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """Update an existing product."""
    session = get_session()
    try:
        product = session.query(Product).get(product_id)
        if not product:
            return jsonify({'error': 'Product not found'}), 404

        data = request.get_json()

        if 'name' in data:
            product.name = data['name']
        if 'description' in data:
            product.description = data['description']
        if 'price' in data:
            product.price = float(data['price'])
        if 'stock' in data:
            product.stock = int(data['stock'])

        session.commit()
        session.refresh(product)

        return jsonify(product.to_dict()), 200
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """Delete a product."""
    session = get_session()
    try:
        product = session.query(Product).get(product_id)
        if not product:
            return jsonify({'error': 'Product not found'}), 404

        session.delete(product)
        session.commit()

        return jsonify({'message': 'Product deleted successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/products/low-stock', methods=['GET'])
def get_low_stock_products():
    """Get products with stock less than 10."""
    session = get_session()
    try:
        threshold = request.args.get('threshold', 10, type=int)
        products = session.query(Product).filter(Product.stock < threshold).all()
        return jsonify([p.to_dict() for p in products]), 200
    finally:
        session.close()


# ============ Order Routes ============

@api.route('/orders', methods=['GET'])
def get_orders():
    """Get all orders."""
    session = get_session()
    try:
        orders = session.query(Order).order_by(Order.order_date.desc()).all()
        return jsonify([o.to_dict(include_items=True) for o in orders]), 200
    finally:
        session.close()


@api.route('/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    """Get a single order by ID with items."""
    session = get_session()
    try:
        order = session.query(Order).get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        return jsonify(order.to_dict(include_items=True)), 200
    finally:
        session.close()


@api.route('/orders', methods=['POST'])
def create_order():
    """Create a new order with items."""
    session = get_session()
    try:
        data = request.get_json()

        # Validate required fields
        if not data.get('customer_name') or not data.get('items'):
            return jsonify({'error': 'Customer name and items are required'}), 400

        # Calculate total and create order items
        total = 0
        order_items = []

        for item_data in data['items']:
            product_id = item_data.get('product_id')
            quantity = item_data.get('quantity', 1)

            product = session.query(Product).get(product_id)
            if not product:
                return jsonify({'error': f'Product {product_id} not found'}), 404

            if product.stock < quantity:
                return jsonify({'error': f'Insufficient stock for {product.name}'}), 400

            unit_price = product.price
            total += unit_price * quantity

            order_items.append(OrderItem(
                product_id=product_id,
                quantity=quantity,
                unit_price=unit_price
            ))

            # Update product stock
            product.stock -= quantity

        # Create order
        order = Order(
            customer_name=data['customer_name'],
            customer_email=data.get('customer_email', ''),
            total=round(total, 2),
            status=data.get('status', 'pending'),
            order_items=order_items
        )

        session.add(order)
        session.commit()
        session.refresh(order)

        return jsonify(order.to_dict(include_items=True)), 201
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    """Update order status."""
    session = get_session()
    try:
        order = session.query(Order).get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404

        data = request.get_json()
        new_status = data.get('status')

        if new_status not in ['pending', 'shipped', 'completed', 'cancelled']:
            return jsonify({'error': 'Invalid status'}), 400

        order.status = new_status
        session.commit()
        session.refresh(order)

        return jsonify(order.to_dict(include_items=True)), 200
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    """Delete an order and its items."""
    session = get_session()
    try:
        order = session.query(Order).get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404

        session.delete(order)
        session.commit()

        return jsonify({'message': 'Order deleted successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        session.close()


@api.route('/orders/by-customer', methods=['GET'])
def get_orders_by_customer():
    """Get orders filtered by customer email."""
    session = get_session()
    try:
        email = request.args.get('email')
        if not email:
            return jsonify({'error': 'Email parameter is required'}), 400

        orders = session.query(Order).filter(
            Order.customer_email == email
        ).order_by(Order.order_date.desc()).all()

        return jsonify([o.to_dict(include_items=True) for o in orders]), 200
    finally:
        session.close()


# ============ Statistics Routes ============

@api.route('/stats', methods=['GET'])
def get_stats():
    """Get aggregate statistics."""
    session = get_session()
    try:
        total_products = session.query(func.count(Product.id)).scalar()
        total_orders = session.query(func.count(Order.id)).scalar()
        total_revenue = session.query(func.sum(Order.total)).filter(
            Order.status.in_(['completed', 'shipped'])
        ).scalar() or 0

        pending_orders = session.query(func.count(Order.id)).filter(
            Order.status == 'pending'
        ).scalar()

        low_stock_count = session.query(func.count(Product.id)).filter(
            Product.stock < 10
        ).scalar()

        # Top selling products
        top_products = session.query(
            Product.name,
            func.sum(OrderItem.quantity).label('total_sold')
        ).join(OrderItem).group_by(Product.id).order_by(
            func.sum(OrderItem.quantity).desc()
        ).limit(5).all()

        stats = {
            'total_products': total_products,
            'total_orders': total_orders,
            'total_revenue': round(total_revenue, 2),
            'pending_orders': pending_orders,
            'low_stock_products': low_stock_count,
            'top_products': [
                {'name': name, 'total_sold': total_sold}
                for name, total_sold in top_products
            ]
        }

        return jsonify(stats), 200
    finally:
        session.close()


# ============ Health Check ============

@api.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'database': 'connected'
    }), 200
