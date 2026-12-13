from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    price: float = Field(gt=0)
    stock: int = Field(default=0, ge=0)
    category: str = Field(default="General", min_length=1, max_length=100)
    image_url: str | None = None
    rating: float = Field(default=4.5, ge=0, le=5)
    featured: bool = False

    @field_validator("category", mode="before")
    @classmethod
    def normalize_category(cls, v):
        if isinstance(v, str) and v.strip():
            return v.strip()
        return "General"

    @field_validator("image_url", mode="before")
    @classmethod
    def normalize_image_url(cls, v):
        if isinstance(v, str):
            stripped = v.strip()
            return stripped or None
        return v


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int
    created_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=128)
    full_name: str | None = Field(default=None, max_length=150)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if "@" not in cleaned or "." not in cleaned.split("@")[-1]:
            raise ValueError("Please enter a valid email address")
        return cleaned


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str | None = None
    is_admin: bool
    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str


class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, gt=0)


class CartItemUpdate(BaseModel):
    quantity: int = Field(gt=0)


class CartItemResponse(BaseModel):
    id: int
    quantity: int
    product: ProductResponse
    model_config = ConfigDict(from_attributes=True)


class CheckoutRequest(BaseModel):
    shipping_name: str | None = Field(default=None, max_length=150)
    shipping_address: str | None = Field(default=None, max_length=500)
    shipping_city: str | None = Field(default=None, max_length=100)
    shipping_postal_code: str | None = Field(default=None, max_length=30)
    shipping_phone: str | None = Field(default=None, max_length=40)
    payment_method: str = Field(default="Card", max_length=50)


class OrderItemResponse(BaseModel):
    id: int
    quantity: int
    price: float
    product: ProductResponse
    model_config = ConfigDict(from_attributes=True)


OrderStatusType = Literal["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]


class OrderStatusUpdate(BaseModel):
    status: OrderStatusType


class OrderUserSummary(BaseModel):
    id: int
    email: str
    full_name: str | None = None
    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    total: float
    status: str = "Confirmed"
    shipping_name: str | None = None
    shipping_address: str | None = None
    shipping_city: str | None = None
    shipping_postal_code: str | None = None
    shipping_phone: str | None = None
    payment_method: str | None = "Card"
    created_at: datetime
    items: list[OrderItemResponse]
    user: OrderUserSummary | None = None
    model_config = ConfigDict(from_attributes=True)
