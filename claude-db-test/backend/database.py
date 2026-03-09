"""
Database initialization and seeding functions.
Sets up MySQL database and populates with test data.
"""
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, Product, Order, OrderItem

# MySQL database connection
# Format: mysql+pymysql://username:password@host:port/database
DATABASE_URL = 'mysql+pymysql://root@localhost:3306/claude_db_test'
engine = create_engine(DATABASE_URL, echo=True)
SessionLocal = sessionmaker(bind=engine)


def init_database():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


def seed_database():
    """Seed database with test data."""
    session = SessionLocal()

    try:
        # Check if database is already seeded
        existing_products = session.query(Product).count()
        if existing_products > 0:
            print(f"Database already contains {existing_products} products. Skipping seed.")
            return
        # Create sample products
        products = [
            Product(
                name="Wireless Mouse",
                description="Ergonomic wireless mouse with 3 buttons",
                price=29.99,
                stock=50
            ),
            Product(
                name="Mechanical Keyboard",
                description="RGB backlit mechanical keyboard",
                price=89.99,
                stock=25
            ),
            Product(
                name="USB-C Cable",
                description="2-meter USB-C charging cable",
                price=12.99,
                stock=100
            ),
            Product(
                name="Laptop Stand",
                description="Adjustable aluminum laptop stand",
                price=45.50,
                stock=30
            ),
            Product(
                name="Webcam HD",
                description="1080p HD webcam with microphone",
                price=69.99,
                stock=15
            ),
            Product(
                name="Monitor 24 inch",
                description="Full HD 24-inch LED monitor",
                price=199.99,
                stock=8
            ),
            Product(
                name="Desk Lamp",
                description="LED desk lamp with adjustable brightness",
                price=34.99,
                stock=40
            ),
            Product(
                name="Phone Stand",
                description="Adjustable phone holder for desk",
                price=15.99,
                stock=60
            ),
            Product(
                name="Headphones",
                description="Noise-cancelling over-ear headphones",
                price=149.99,
                stock=20
            ),
            Product(
                name="External SSD 1TB",
                description="Portable 1TB solid state drive",
                price=129.99,
                stock=12
            ),
            Product(
                name="Screen Protector",
                description="Tempered glass screen protector",
                price=9.99,
                stock=75
            ),
            Product(
                name="Laptop Bag",
                description="Padded laptop bag with multiple compartments",
                price=39.99,
                stock=22
            ),
            Product(
                name="Wireless Charger",
                description="Fast wireless charging pad",
                price=24.99,
                stock=35
            ),
            Product(
                name="Bluetooth Speaker",
                description="Portable waterproof Bluetooth speaker",
                price=54.99,
                stock=18
            ),
            Product(
                name="Drawing Tablet",
                description="Digital drawing tablet with stylus",
                price=179.99,
                stock=7
            )
        ]

        session.add_all(products)
        session.commit()
        print(f"Added {len(products)} products to database")

        # Create sample orders
        orders_data = [
            {
                'customer_name': 'John Doe',
                'customer_email': 'john.doe@example.com',
                'status': 'completed',
                'days_ago': 5,
                'items': [(1, 2), (3, 3)]  # (product_id, quantity)
            },
            {
                'customer_name': 'Jane Smith',
                'customer_email': 'jane.smith@example.com',
                'status': 'completed',
                'days_ago': 4,
                'items': [(2, 1), (5, 1), (7, 2)]
            },
            {
                'customer_name': 'Bob Johnson',
                'customer_email': 'bob.j@example.com',
                'status': 'pending',
                'days_ago': 1,
                'items': [(6, 1)]
            },
            {
                'customer_name': 'Alice Williams',
                'customer_email': 'alice.w@example.com',
                'status': 'completed',
                'days_ago': 7,
                'items': [(9, 1), (11, 2)]
            },
            {
                'customer_name': 'Charlie Brown',
                'customer_email': 'charlie.b@example.com',
                'status': 'shipped',
                'days_ago': 2,
                'items': [(4, 2), (8, 3), (13, 1)]
            },
            {
                'customer_name': 'Diana Prince',
                'customer_email': 'diana.p@example.com',
                'status': 'pending',
                'days_ago': 0,
                'items': [(10, 1), (12, 1)]
            },
            {
                'customer_name': 'Eve Adams',
                'customer_email': 'eve.adams@example.com',
                'status': 'completed',
                'days_ago': 10,
                'items': [(14, 2)]
            },
            {
                'customer_name': 'Frank Miller',
                'customer_email': 'frank.m@example.com',
                'status': 'cancelled',
                'days_ago': 3,
                'items': [(15, 1), (7, 1)]
            }
        ]

        for order_data in orders_data:
            # Calculate order total
            total = 0
            order_items = []

            for product_id, quantity in order_data['items']:
                product = session.query(Product).get(product_id)
                if product:
                    unit_price = product.price
                    total += unit_price * quantity
                    order_items.append(OrderItem(
                        product_id=product_id,
                        quantity=quantity,
                        unit_price=unit_price
                    ))

            # Create order
            order = Order(
                customer_name=order_data['customer_name'],
                customer_email=order_data['customer_email'],
                order_date=datetime.utcnow() - timedelta(days=order_data['days_ago']),
                total=round(total, 2),
                status=order_data['status'],
                order_items=order_items
            )

            session.add(order)

        session.commit()
        print(f"Added {len(orders_data)} orders to database")

        print("\n=== Database seeded successfully! ===")
        print(f"Total Products: {session.query(Product).count()}")
        print(f"Total Orders: {session.query(Order).count()}")
        print(f"Total Order Items: {session.query(OrderItem).count()}")

    except Exception as e:
        session.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        session.close()


def get_session():
    """Get a new database session."""
    return SessionLocal()
