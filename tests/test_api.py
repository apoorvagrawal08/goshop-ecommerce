import asyncio
import json
import os
import tempfile
import unittest
from urllib.parse import urlencode

# Point DATABASE_URL to an isolated temporary SQLite database before importing app modules
_tmp_dir = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
os.environ["DATABASE_URL"] = f"sqlite:///{os.path.join(_tmp_dir.name, 'test_ecommerce.db')}"
os.environ["SECRET_KEY"] = "test-secret-key-for-unit-tests"

from app import auth, models  # noqa: E402
from app.database import SessionLocal, engine, ensure_schema_columns  # noqa: E402
from app.main import app  # noqa: E402


class _Response:
    def __init__(self, status_code: int, body: bytes):
        self.status_code = status_code
        self.text = body.decode("utf-8", errors="replace")

    def json(self):
        return json.loads(self.text)


class _AsgiClient:
    def __init__(self, asgi_app):
        self.app = asgi_app

    def request(self, method: str, path: str, json_body=None, data=None, headers=None):
        req_headers = [(b"host", b"testserver")]
        if headers:
            for k, v in headers.items():
                req_headers.append((k.lower().encode("latin-1"), v.encode("latin-1")))

        body_bytes = b""
        if json_body is not None:
            body_bytes = json.dumps(json_body).encode("utf-8")
            req_headers.append((b"content-type", b"application/json"))
        elif data is not None:
            body_bytes = urlencode(data).encode("utf-8")
            req_headers.append((b"content-type", b"application/x-www-form-urlencoded"))

        scope = {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": method.upper(),
            "scheme": "http",
            "path": path,
            "raw_path": path.encode("latin-1"),
            "query_string": b"",
            "headers": req_headers,
            "client": ("127.0.0.1", 12345),
            "server": ("testserver", 80),
        }

        async def _call():
            sent = False
            status_code = 500
            chunks = []

            async def receive():
                nonlocal sent
                if not sent:
                    sent = True
                    return {"type": "http.request", "body": body_bytes, "more_body": False}
                return {"type": "http.disconnect"}

            async def send(message):
                nonlocal status_code
                if message["type"] == "http.response.start":
                    status_code = message["status"]
                elif message["type"] == "http.response.body":
                    chunks.append(message.get("body", b""))

            await self.app(scope, receive, send)
            return _Response(status_code, b"".join(chunks))

        return asyncio.run(_call())

    def get(self, path, headers=None):
        return self.request("GET", path, headers=headers)

    def post(self, path, json=None, data=None, headers=None):
        return self.request("POST", path, json_body=json, data=data, headers=headers)

    def put(self, path, json=None, headers=None):
        return self.request("PUT", path, json_body=json, headers=headers)

    def patch(self, path, json=None, headers=None):
        return self.request("PATCH", path, json_body=json, headers=headers)

    def delete(self, path, headers=None):
        return self.request("DELETE", path, headers=headers)


class EcommerceApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = _AsgiClient(app)

    @classmethod
    def tearDownClass(cls):
        engine.dispose()

    def test_ensure_schema_columns_is_idempotent(self):
        ensure_schema_columns(engine)

    def _auth_header(self, token: str) -> dict:
        return {"Authorization": f"Bearer {token}"}

    def _create_admin_and_login(self, email: str, password: str) -> str:
        db = SessionLocal()
        try:
            existing = db.query(models.User).filter(models.User.email == email).first()
            if not existing:
                admin_user = models.User(
                    email=email,
                    full_name="Store Admin",
                    password=auth.hash_password(password),
                    is_admin=True,
                )
                db.add(admin_user)
                db.commit()
        finally:
            db.close()

        res = self.client.post("/login", data={"username": email, "password": password})
        self.assertEqual(res.status_code, 200, res.text)
        return res.json()["access_token"]

    def test_full_ecommerce_flow(self):
        # 1. Health check
        home = self.client.get("/")
        self.assertEqual(home.status_code, 200)

        # 2. Register & login a customer
        reg = self.client.post(
            "/register",
            json={
                "email": "Shopper@Example.com",
                "password": "secret123",
                "full_name": "Aarav Sharma",
            },
        )
        self.assertEqual(reg.status_code, 200, reg.text)
        self.assertEqual(reg.json()["email"], "shopper@example.com")
        self.assertFalse(reg.json()["is_admin"])

        login_res = self.client.post(
            "/login", data={"username": "shopper@example.com", "password": "secret123"}
        )
        self.assertEqual(login_res.status_code, 200, login_res.text)
        user_token = login_res.json()["access_token"]

        me_res = self.client.get("/me", headers=self._auth_header(user_token))
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["full_name"], "Aarav Sharma")

        # 3. Non-admin cannot create product or seed demo
        forbidden = self.client.post(
            "/products",
            json={"name": "Unauthorized", "price": 100, "stock": 5},
            headers=self._auth_header(user_token),
        )
        self.assertEqual(forbidden.status_code, 403)

        # 4. Admin seeds demo catalog & creates/updates/deletes a product
        admin_token = self._create_admin_and_login("admin@goshop.test", "adminpass123")
        seed_res = self.client.post("/admin/seed-demo", headers=self._auth_header(admin_token))
        self.assertEqual(seed_res.status_code, 200, seed_res.text)
        self.assertGreaterEqual(len(seed_res.json()), 2)

        create_res = self.client.post(
            "/products",
            json={
                "name": "Temp Test Mug",
                "description": "Double-walled ceramic mug",
                "price": 799,
                "stock": 10,
                "category": "Home & Living",
                "featured": False,
            },
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(create_res.status_code, 200, create_res.text)
        temp_id = create_res.json()["id"]

        update_res = self.client.put(
            f"/products/{temp_id}",
            json={
                "name": "Temp Test Mug Pro",
                "description": "Updated description",
                "price": 899,
                "stock": 8,
                "category": "Home & Living",
                "featured": True,
            },
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(update_res.status_code, 200, update_res.text)
        self.assertEqual(update_res.json()["price"], 899.0)

        del_res = self.client.delete(
            f"/products/{temp_id}", headers=self._auth_header(admin_token)
        )
        self.assertEqual(del_res.status_code, 200)

        # 5. Customer adds item to cart, updates quantity, and checks out
        products = self.client.get("/products").json()
        target = products[0]
        initial_stock = target["stock"]

        add_res = self.client.post(
            "/cart",
            json={"product_id": target["id"], "quantity": 1},
            headers=self._auth_header(user_token),
        )
        self.assertEqual(add_res.status_code, 200, add_res.text)
        cart_item_id = add_res.json()["id"]

        patch_res = self.client.patch(
            f"/cart/{cart_item_id}",
            json={"quantity": 2},
            headers=self._auth_header(user_token),
        )
        self.assertEqual(patch_res.status_code, 200, patch_res.text)
        self.assertEqual(patch_res.json()["quantity"], 2)

        checkout_res = self.client.post(
            "/orders/checkout",
            json={
                "shipping_name": "Aarav Sharma",
                "shipping_address": "100ft Road",
                "shipping_city": "Bengaluru",
                "shipping_postal_code": "560038",
                "shipping_phone": "9876543210",
                "payment_method": "UPI",
            },
            headers=self._auth_header(user_token),
        )
        self.assertEqual(checkout_res.status_code, 200, checkout_res.text)
        order = checkout_res.json()
        self.assertEqual(order["status"], "Confirmed")
        self.assertEqual(order["payment_method"], "UPI")
        self.assertEqual(order["total"], round(2 * target["price"], 2))

        # Verify stock decreased
        after_product = self.client.get(f"/products/{target['id']}").json()
        self.assertEqual(after_product["stock"], initial_stock - 2)

        # 6. Admin updates order status to Shipped, then Cancelled (stock restored)
        admin_orders = self.client.get(
            "/admin/orders", headers=self._auth_header(admin_token)
        )
        self.assertEqual(admin_orders.status_code, 200)
        self.assertEqual(len(admin_orders.json()), 1)

        ship_res = self.client.patch(
            f"/admin/orders/{order['id']}",
            json={"status": "Shipped"},
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(ship_res.status_code, 200)
        self.assertEqual(ship_res.json()["status"], "Shipped")

        cancel_res = self.client.patch(
            f"/admin/orders/{order['id']}",
            json={"status": "Cancelled"},
            headers=self._auth_header(admin_token),
        )
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.json()["status"], "Cancelled")

        restored_product = self.client.get(f"/products/{target['id']}").json()
        self.assertEqual(restored_product["stock"], initial_stock)


if __name__ == "__main__":
    unittest.main()
