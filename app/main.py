import os
from fastapi import Body, Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from . import auth, models, schemas
from .database import Base, SessionLocal, engine, ensure_schema_columns, get_db

Base.metadata.create_all(bind=engine)
ensure_schema_columns(engine)

app = FastAPI(title="GoShop E-Commerce API", version="2.0.0")


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://goshop-ecommerce.vercel.app",
]

frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DEMO_PRODUCTS = [
    {
        "name": "Nike Air Zoom Running Sneakers",
        "description": "Responsive dual-density Zoom Air cushioning with breathable engineered mesh upper and high-traction rubber outsole for road and studio training.",
        "price": 5499.0,
        "stock": 14,
        "category": "Shoes",
        "image_url": "/images/products/nike-sneakers.avif",
        "rating": 4.9,
        "featured": True,
    },
    {
        "name": "Classic Cotton Oversized Hoodie",
        "description": "Heavyweight 400 GSM combed cotton fleece with dropped shoulders, double-lined hood, and ribbed cuffs for all-day comfort.",
        "price": 1899.0,
        "stock": 22,
        "category": "Clothing",
        "image_url": "/images/products/hoodie.webp",
        "rating": 4.7,
        "featured": True,
    },
    {
        "name": "Slim-Fit Denim Jacket",
        "description": "Washed light-indigo stretch denim with classic button-front closure, dual chest flap pockets, and reinforced contrast stitching.",
        "price": 2799.0,
        "stock": 16,
        "category": "Clothing",
        "image_url": "/images/products/denim-jacket.avif",
        "rating": 4.6,
        "featured": True,
    },
    {
        "name": "Minimalist Leather Crossbody Bag",
        "description": "Full-grain oxblood leather everyday crossbody with magnetic flap closure, adjustable strap, and organized interior card slots.",
        "price": 3299.0,
        "stock": 11,
        "category": "Accessories",
        "image_url": "/images/products/crossbody-bag.webp",
        "rating": 4.8,
        "featured": True,
    },
    {
        "name": "Wireless Noise-Cancelling Headphones",
        "description": "Precision-tuned 40mm drivers with adaptive active noise cancellation, 38-hour battery life, and plush memory-foam ear cushions.",
        "price": 6499.0,
        "stock": 18,
        "category": "Electronics",
        "image_url": "/images/products/headphones.jpg",
        "rating": 4.8,
        "featured": True,
    },
    {
        "name": "Chronos Analog Wristwatch",
        "description": "Deep-blue chronograph dial with stainless steel bezel, 50m water resistance, and textured silicone strap.",
        "price": 4299.0,
        "stock": 9,
        "category": "Accessories",
        "image_url": "/images/products/watch.webp",
        "rating": 4.7,
        "featured": True,
    },
    {
        "name": "Minimalist Mechanical Keyboard",
        "description": "Compact 75% hot-swappable wireless mechanical keyboard with CNC aluminum frame and tactile switches.",
        "price": 5299.0,
        "stock": 12,
        "category": "Electronics",
        "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
        "rating": 4.9,
        "featured": False,
    },
    {
        "name": "Ceramic Pour-Over Coffee Set",
        "description": "Hand-glazed stoneware dripper and matching carafe engineered for balanced thermal retention.",
        "price": 2199.0,
        "stock": 25,
        "category": "Home & Living",
        "image_url": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
        "rating": 4.6,
        "featured": False,
    },
]


def ensure_curated_catalog():
    """Ensure the 6 user-curated products exist with their local images."""
    db = SessionLocal()
    try:
        existing_by_name = {
            p.name.lower(): p for p in db.query(models.Product).all()
        }
        changed = False
        for item in DEMO_PRODUCTS[:6]:
            existing = existing_by_name.get(item["name"].lower())
            if existing is None:
                db.add(models.Product(**item))
                changed = True
            elif existing.image_url != item["image_url"]:
                existing.image_url = item["image_url"]
                changed = True
        if changed:
            db.commit()
    finally:
        db.close()


ensure_curated_catalog()


@app.get("/")
def home():
    return {"message": "GoShop E-Commerce API is running", "status": "ok"}


@app.post("/products", response_model=schemas.ProductResponse)
def create_product(
    product: schemas.ProductCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    new_product = models.Product(**product.model_dump())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


@app.get("/products", response_model=list[schemas.ProductResponse])
def list_products(
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    featured: bool | None = Query(default=None),
    sort: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Product)

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.Product.name.ilike(term),
                models.Product.description.ilike(term),
                models.Product.category.ilike(term),
            )
        )

    if category and category.strip() and category.strip().lower() != "all":
        query = query.filter(models.Product.category == category.strip())

    if featured is not None:
        query = query.filter(models.Product.featured == featured)

    if sort == "price_asc":
        query = query.order_by(models.Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(models.Product.price.desc())
    elif sort == "rating":
        query = query.order_by(models.Product.rating.desc(), models.Product.id.desc())
    else:
        query = query.order_by(models.Product.featured.desc(), models.Product.id.desc())

    return query.all()


@app.get("/products/{product_id}", response_model=schemas.ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.put("/products/{product_id}", response_model=schemas.ProductResponse)
def update_product(
    product_id: int,
    updated: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, value in updated.model_dump().items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@app.delete("/products/{product_id}")
def delete_product(
    product_id: int,
    force: bool = Query(default=False),
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    has_orders = (
        db.query(models.OrderItem)
        .filter(models.OrderItem.product_id == product_id)
        .first()
        is not None
    )
    if has_orders and not force:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a product linked to existing orders. Set stock to 0 instead.",
        )

    if has_orders and force:
        db.query(models.OrderItem).filter(models.OrderItem.product_id == product_id).delete()

    db.query(models.CartItem).filter(models.CartItem.product_id == product_id).delete()
    db.delete(product)
    db.commit()
    return {"message": "Product deleted"}


@app.delete("/admin/products/category/{category}")
def delete_products_by_category(
    category: str,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    products = (
        db.query(models.Product)
        .filter(models.Product.category.ilike(category.strip()))
        .all()
    )
    if not products:
        return {"message": f"No products found in category '{category}'", "deleted": 0}

    deleted_count = 0
    for product in products:
        has_orders = (
            db.query(models.OrderItem)
            .filter(models.OrderItem.product_id == product.id)
            .first()
            is not None
        )
        if has_orders:
            continue
        db.query(models.CartItem).filter(models.CartItem.product_id == product.id).delete()
        db.delete(product)
        deleted_count += 1

    db.commit()
    return {"message": f"Deleted {deleted_count} products from '{category}'", "deleted": deleted_count}


@app.post("/admin/seed-demo", response_model=list[schemas.ProductResponse])
def seed_demo_products(
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    existing_names = {p.name.lower() for p in db.query(models.Product).all()}
    created = []
    for item in DEMO_PRODUCTS:
        if item["name"].lower() not in existing_names:
            product = models.Product(**item)
            db.add(product)
            created.append(product)
    db.commit()
    for product in created:
        db.refresh(product)
    return created


@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        email=user.email,
        full_name=user.full_name.strip() if user.full_name else None,
        password=auth.hash_password(user.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login", response_model=schemas.Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    email = form_data.username.strip().lower()
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None or not auth.verify_password(form_data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = auth.create_access_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer"}


@app.get("/me", response_model=schemas.UserResponse)
def me(user: models.User = Depends(auth.get_current_user)):
    return user


@app.post("/cart", response_model=schemas.CartItemResponse)
def add_to_cart(
    item: schemas.CartItemCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    cart_item = (
        db.query(models.CartItem)
        .filter(
            models.CartItem.user_id == user.id,
            models.CartItem.product_id == item.product_id,
        )
        .first()
    )

    new_quantity = item.quantity + (cart_item.quantity if cart_item else 0)
    if new_quantity > product.stock:
        raise HTTPException(status_code=400, detail="Not enough stock available")

    if cart_item:
        cart_item.quantity = new_quantity
    else:
        cart_item = models.CartItem(
            user_id=user.id,
            product_id=item.product_id,
            quantity=item.quantity,
        )
        db.add(cart_item)

    db.commit()
    db.refresh(cart_item)
    return cart_item


@app.patch("/cart/{item_id}", response_model=schemas.CartItemResponse)
def update_cart_item(
    item_id: int,
    payload: schemas.CartItemUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    cart_item = (
        db.query(models.CartItem)
        .options(joinedload(models.CartItem.product))
        .filter(
            models.CartItem.id == item_id,
            models.CartItem.user_id == user.id,
        )
        .first()
    )
    if cart_item is None:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if payload.quantity > cart_item.product.stock:
        raise HTTPException(
            status_code=400,
            detail=f"Only {cart_item.product.stock} left in stock for {cart_item.product.name}",
        )

    cart_item.quantity = payload.quantity
    db.commit()
    db.refresh(cart_item)
    return cart_item


@app.get("/cart", response_model=list[schemas.CartItemResponse])
def view_cart(
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.CartItem)
        .options(joinedload(models.CartItem.product))
        .filter(models.CartItem.user_id == user.id)
        .order_by(models.CartItem.id.asc())
        .all()
    )


@app.delete("/cart/{item_id}")
def remove_from_cart(
    item_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    cart_item = (
        db.query(models.CartItem)
        .filter(
            models.CartItem.id == item_id,
            models.CartItem.user_id == user.id,
        )
        .first()
    )
    if cart_item is None:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(cart_item)
    db.commit()
    return {"message": "Item removed from cart"}


@app.delete("/cart")
def clear_cart(
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    db.query(models.CartItem).filter(models.CartItem.user_id == user.id).delete()
    db.commit()
    return {"message": "Cart cleared"}


@app.post("/orders/checkout", response_model=schemas.OrderResponse)
def checkout(
    payload: schemas.CheckoutRequest | None = Body(default=None),
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    cart_items = (
        db.query(models.CartItem)
        .options(joinedload(models.CartItem.product))
        .filter(models.CartItem.user_id == user.id)
        .all()
    )
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = 0.0
    for item in cart_items:
        if item.quantity > item.product.stock:
            raise HTTPException(
                status_code=400, detail=f"Not enough stock for {item.product.name}"
            )
        total += item.quantity * item.product.price

    checkout_data = payload or schemas.CheckoutRequest()
    order = models.Order(
        user_id=user.id,
        total=round(total, 2),
        status="Confirmed",
        shipping_name=checkout_data.shipping_name,
        shipping_address=checkout_data.shipping_address,
        shipping_city=checkout_data.shipping_city,
        shipping_postal_code=checkout_data.shipping_postal_code,
        shipping_phone=checkout_data.shipping_phone,
        payment_method=checkout_data.payment_method or "Card",
    )
    db.add(order)
    db.flush()

    for item in cart_items:
        db.add(
            models.OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                price=item.product.price,
            )
        )
        item.product.stock -= item.quantity
        db.delete(item)

    db.commit()
    db.refresh(order)
    return order


@app.get("/orders", response_model=list[schemas.OrderResponse])
def my_orders(
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.Order)
        .options(
            joinedload(models.Order.items).joinedload(models.OrderItem.product),
            joinedload(models.Order.user),
        )
        .filter(models.Order.user_id == user.id)
        .order_by(models.Order.created_at.desc(), models.Order.id.desc())
        .all()
    )


@app.get("/admin/orders", response_model=list[schemas.OrderResponse])
def list_all_orders(
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    return (
        db.query(models.Order)
        .options(
            joinedload(models.Order.items).joinedload(models.OrderItem.product),
            joinedload(models.Order.user),
        )
        .order_by(models.Order.created_at.desc(), models.Order.id.desc())
        .all()
    )


@app.patch("/admin/orders/{order_id}", response_model=schemas.OrderResponse)
def update_order_status(
    order_id: int,
    payload: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(auth.get_current_admin),
):
    order = (
        db.query(models.Order)
        .options(
            joinedload(models.Order.items).joinedload(models.OrderItem.product),
            joinedload(models.Order.user),
        )
        .filter(models.Order.id == order_id)
        .first()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != "Cancelled" and payload.status == "Cancelled":
        for item in order.items:
            if item.product:
                item.product.stock += item.quantity

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
