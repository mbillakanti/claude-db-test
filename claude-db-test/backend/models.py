"""
Database models for the test application.
Defines Product, Order, and OrderItem models with relationships.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()


class Product(Base):
    """Product model representing items available for purchase."""
    __tablename__ = 'products'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship to order items
    order_items = relationship('OrderItem', back_populates='product')

    def to_dict(self):
        """Convert model to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'stock': self.stock,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Order(Base):
    """Order model representing customer orders."""
    __tablename__ = 'orders'

    id = Column(Integer, primary_key=True)
    customer_name = Column(String(100), nullable=False)
    customer_email = Column(String(100))
    order_date = Column(DateTime, default=datetime.utcnow)
    total = Column(Float, default=0.0)
    status = Column(String(20), default='pending')

    # Relationship to order items
    order_items = relationship('OrderItem', back_populates='order', cascade='all, delete-orphan')

    def to_dict(self, include_items=False):
        """Convert model to dictionary for JSON serialization."""
        result = {
            'id': self.id,
            'customer_name': self.customer_name,
            'customer_email': self.customer_email,
            'order_date': self.order_date.isoformat() if self.order_date else None,
            'total': self.total,
            'status': self.status
        }
        if include_items:
            result['items'] = [item.to_dict() for item in self.order_items]
        return result


class OrderItem(Base):
    """OrderItem model representing individual items in an order."""
    __tablename__ = 'order_items'

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey('orders.id'), nullable=False)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)

    # Relationships
    order = relationship('Order', back_populates='order_items')
    product = relationship('Product', back_populates='order_items')

    def to_dict(self):
        """Convert model to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'order_id': self.order_id,
            'product_id': self.product_id,
            'product_name': self.product.name if self.product else None,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'subtotal': self.quantity * self.unit_price
        }
