from datetime import datetime
from pathlib import Path
import json
import re
import sqlite3
from difflib import SequenceMatcher

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "database.db"

app = Flask(__name__)

# ==================================================
# FOOD MENU
# ==================================================


MENU = [

    # ==========================================
    # 1. VEG FOOD
    # ==========================================

    {
        "id": "paneer-tikka",
        "name": "Paneer Tikka",
        "category": "Veg Food",
        "price": 220,
        "description": "Marinated paneer grilled with peppers.",
        "image": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["paneer"]
    },
    {
        "id": "masala-dosa",
        "name": "Masala Dosa",
        "category": "Veg Food",
        "price": 120,
        "description": "Crispy dosa filled with spiced potato masala.",
        "image": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["dosa"]
    },
    {
        "id": "chole-bhature",
        "name": "Chole Bhature",
        "category": "Veg Food",
        "price": 160,
        "description": "Fluffy bhature served with spicy chickpea curry.",
        "image": "https://media.istockphoto.com/id/1321061416/photo/chickpeas-masala-and-bhatura-or-puri-garnished-with-fresh-green-coriander-and-ingredients.jpg?s=612x612&w=0&k=20&c=CH7Eyy31a2F9BlzkLmvcqLDm6V9qJSdJ37N-gphrx0M=",
        "aliases": ["chole", "bhature"]
    },
    {
        "id": "paneer-roll",
        "name": "Paneer Roll",
        "category": "Veg Food",
        "price": 150,
        "description": "Soft wrap filled with paneer and vegetables.",
        "image": "https://media.istockphoto.com/id/2126797902/photo/selective-focus-of-indian-food-paneer-roll-or-paneer-kathi-roll.jpg?s=612x612&w=0&k=20&c=E-WiHPt1eTEYZR1AGcLzUF_R2zI1qKSHvMarXJ22KXA=",
        "aliases": ["roll"]
    },
    {
        "id": "burger",
        "name": "Classic Burger",
        "category": "Veg Food",
        "price": 120,
        "description": "A tasty burger with fresh lettuce and sauce.",
        "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["burger", "hamburger"]
    },
    {
        "id": "pizza",
        "name": "Margherita Pizza",
        "category": "Veg Food",
        "price": 250,
        "description": "Cheesy pizza with tomato and herbs.",
        "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["pizza"]
    },
    {
        "id": "sandwich",
        "name": "Mixed Veg Sandwich",
        "category": "Veg Food",
        "price": 100,
        "description": "Mixed vegetables and paneer in fresh bread.",
        "image": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["sandwich"]
    },


    # ==========================================
    # 2. NON-VEG FOOD
    # ==========================================

    {
        "id": "chicken-biryani",
        "name": "Chicken Biryani",
        "category": "Non-Veg Food",
        "price": 240,
        "description": "Aromatic basmati rice cooked with spiced chicken.",
        "image": "https://media.istockphoto.com/id/1345624336/photo/chicken-biriyani.webp?a=1&b=1&s=612x612&w=0&k=20&c=a8j_p9BkWtsSX7WkcqeetigH8PYWXGayIGto9GiehNY=",
        "aliases": ["biryani", "chicken biriyani"]
    },
    {
        "id": "chicken-wings",
        "name": "Chicken Wings",
        "category": "Non-Veg Food",
        "price": 240,
        "description": "Crispy, flavourful chicken wings.",
        "image": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["wings"]
    },
    {
        "id": "chicken-shawarma",
        "name": "Chicken Shawarma",
        "category": "Non-Veg Food",
        "price": 200,
        "description": "Chicken, salad and sauce wrapped in soft bread.",
        "image": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["shawarma"]
    },
    {
        "id": "chicken-curry",
        "name": "Chicken Curry",
        "category": "Non-Veg Food",
        "price": 220,
        "description": "Chicken simmered in a rich Indian gravy.",
        "image": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=900&auto=format&fit=crop",
        "aliases": ["chicken masala"]
    },


    # ==========================================
    # 3. CHINESE FOOD
    # ==========================================

    {
        "id": "veg-momos",
        "name": "Veg Momos",
        "category": "Chinese Food",
        "price": 140,
        "description": "Steamed vegetable dumplings served with spicy chutney.",
        "image": "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["momos", "vegetable momos"]
    },
    {
        "id": "chicken-momos",
        "name": "Chicken Momos",
        "category": "Chinese Food",
        "price": 170,
        "description": "Juicy chicken-filled dumplings.",
        "image": "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=900&auto=format&fit=crop",
        "aliases": ["chicken dumplings"]
    },
    {
        "id": "veg-noodles",
        "name": "Veg Hakka Noodles",
        "category": "Chinese Food",
        "price": 160,
        "description": "Wok-tossed noodles with fresh vegetables.",
        "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=900&auto=format&fit=crop",
        "aliases": ["hakka noodles", "noodles", "veg noodles"]
    },
    {
        "id": "fried-rice",
        "name": "Veg Fried Rice",
        "category": "Chinese Food",
        "price": 150,
        "description": "Classic fried rice with vegetables and sauces.",
        "image": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=900&auto=format&fit=crop",
        "aliases": ["fried rice", "rice"]
    },
    {
        "id": "manchurian",
        "name": "Veg Manchurian",
        "category": "Chinese Food",
        "price": 180,
        "description": "Crispy vegetable balls in tangy Manchurian sauce.",
        "image": "https://media.istockphoto.com/id/1471677158/photo/delicious-indochinese-food-vegetable-manchurian-made-of-cabbages-and-vegetables.jpg?s=612x612&w=0&k=20&c=x96aZjbsWN1Nm8UvIN7oW-RVVGueYOZb7kjgnYo7yMo=",
        "aliases": ["manchurian"]
    },


    # ==========================================
    # 4. BAKERY ITEMS
    # ==========================================

    {
        "id": "chocolate-cake",
        "name": "Chocolate Cake",
        "category": "Bakery Items",
        "price": 220,
        "description": "Rich and soft chocolate cake.",
        "image": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["cake"]
    },
    {
        "id": "donut",
        "name": "Chocolate Donut",
        "category": "Bakery Items",
        "price": 90,
        "description": "Soft donut topped with chocolate.",
        "image": "https://images.unsplash.com/photo-1631143069453-0aa7bba64862?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
        "aliases": ["donut", "doughnut"]
    },
    {
        "id": "pastry",
        "name": "Black Forest Pastry",
        "category": "Bakery Items",
        "price": 110,
        "description": "Chocolate and cream layered pastry.",
        "image": "https://media.istockphoto.com/id/482189450/photo/sweet-cakes-food-isolated-on-white.jpg?s=612x612&w=0&k=20&c=knfRRMhAO8B72EUZZVFZlp_of_TxLScpKDbVPG5NsC0=",
        "aliases": ["pastry"]
    },


    # ==========================================
    # 5. COLD DRINKS (BEVERAGES)
    # ==========================================

    {
        "id": "cold-drink",
        "name": "Soft Drink",
        "category": "Cold Drinks (Beverages)",
        "price": 60,
        "description": "Chilled fizzy soft drink.",
        "image": "https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["cold drink", "coke", "pepsi", "soft drink"]
    },
    {
        "id": "lemon-juice",
        "name": "Fresh Lemon Juice",
        "category": "Cold Drinks (Beverages)",
        "price": 70,
        "description": "Refreshing fresh lemon juice.",
        "image": "https://media.istockphoto.com/id/1321113579/photo/summer-fresh-cold-cocktail-with-mint-and-lemon.webp?a=1&b=1&s=612x612&w=0&k=20&c=hr3PlOahxz_9hhIQ3F19xQp_YmtAdc1kT_I6-ap8dhM=",
        "aliases": ["lemon juice", "lime juice", "juice"]
    },
    {
        "id": "chocolate-shake",
        "name": "Chocolate Milkshake",
        "category": "Cold Drinks (Beverages)",
        "price": 150,
        "description": "Creamy chocolate milkshake.",
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=1000&auto=format&fit=crop",
        "aliases": ["milkshake", "shake"]
    }

]


# ==========================================
# MENU CATEGORIES
# ==========================================

CATEGORIES = [
    "All",
    "Veg Food",
    "Non-Veg Food",
    "Chinese Food",
    "Bakery Items",
    "Cold Drinks (Beverages)"
]


MENU_BY_ID = {
    item["id"]: item for item in MENU
}


# ==================================================
# DATABASE
# ==================================================

def connect_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def create_table():
    """Create the orders table and add missing columns safely."""

    with connect_db() as conn:

        conn.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_name TEXT,
                quantity INTEGER,
                customer_name TEXT,
                address TEXT
            )
        """)

        existing_columns = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(orders)")
        }

        additions = {
            "phone_number": "TEXT",
            "order_details": "TEXT DEFAULT '[]'",
            "total_amount": "REAL DEFAULT 0",
            "order_status": "TEXT DEFAULT 'Placed'",
            "created_at": "TEXT"
        }

        for column_name, definition in additions.items():

            if column_name not in existing_columns:
                conn.execute(
                    f"ALTER TABLE orders ADD COLUMN {column_name} {definition}"
                )


create_table()


# ==================================================
# TEXT AND FOOD RECOGNITION
# ==================================================

def normalise(text):
    text = (text or "").lower().replace("₹", " rupees ")

    return re.sub(
        r"[^a-z0-9\s]",
        " ",
        text
    ).strip()


def find_menu_item(text):
    cleaned = normalise(text)
    candidates = []

    for item in MENU:

        aliases = [
            item["name"],
            *item["aliases"]
        ]

        for alias in aliases:

            alias_text = normalise(alias)

            if re.search(
                r"\b" + re.escape(alias_text) + r"(?:s|es)?\b",
                cleaned
            ):
                candidates.append(
                    (
                        len(alias_text.split()),
                        len(alias_text),
                        item
                    )
                )

    if candidates:
        candidates.sort(
            key=lambda value: (value[0], value[1]),
            reverse=True
        )

        return candidates[0][2], False

    words = cleaned.split()
    best_item = None
    best_score = 0

    for item in MENU:

        aliases = [
            item["name"],
            *item["aliases"]
        ]

        for alias in aliases:

            alias_text = normalise(alias)

            score = SequenceMatcher(
                None,
                cleaned,
                alias_text
            ).ratio()

            if len(words) <= 5 and score > best_score:
                best_item = item
                best_score = score

    if best_score >= 0.84:
        return best_item, True

    return None, False


def extract_quantity(text):

    words = normalise(text).split()

    number_words = {
        "a": 1,
        "an": 1,
        "one": 1,
        "two": 2,
        "three": 3,
        "four": 4,
        "five": 5,
        "six": 6
    }

    for word in words:

        if word.isdigit():

            quantity = int(word)

            if 1 <= quantity <= 20:
                return quantity

        if word in number_words:
            return number_words[word]

    return 1


# ==================================================
# VOICE ASSISTANT RESPONSE LOGIC
# ==================================================

def assistant_response(message, cart=None, pending=None):

    text = normalise(message)

    cart = cart if isinstance(cart, list) else []
    pending = pending if isinstance(pending, dict) else None

    if not text:
        return {
            "reply": "I didn't hear that clearly. Please try again.",
            "action": "clarify",
            "pending": pending
        }

    # IMPORTANT: Check checkout commands BEFORE checking "yes".
    # This prevents an old add-item confirmation from being reused.

    checkout_phrases = [
        "checkout",
        "check out",
        "proceed to checkout",
        "go to checkout",
        "place my order",
        "place order",
        "finish order",
        "confirm order",
        "order now"
    ]

    if any(phrase in text for phrase in checkout_phrases):

        if not cart:
            return {
                "reply": "Your cart is empty. Please add a food item before checkout.",
                "action": "clarify",
                "pending": None
            }

        return {
            "reply": "Let's complete your order. I will ask for your name, mobile number and delivery address.",
            "action": "open_checkout",
            "pending": None
        }

    # Confirm an item addition or removal.

    if re.fullmatch(
        r"(?:yes|yeah|yep|confirm|correct|okay|ok|sure|go ahead)",
        text
    ):

        if pending:

            pending_action = pending.get("action")
            pending_data = pending.get("data") or {}

            if pending_action == "add":

                item = MENU_BY_ID.get(
                    str(pending_data.get("id", ""))
                )

                try:
                    quantity = int(
                        pending_data.get("quantity", 1)
                    )
                except (TypeError, ValueError):
                    quantity = 1

                if item and 1 <= quantity <= 20:
                    return {
                        "reply": f"Done. I have added {quantity} {item['name']} to your cart.",
                        "action": "add_item",
                        "item": item,
                        "quantity": quantity,
                        "pending": None
                    }

            if pending_action == "remove":

                item = MENU_BY_ID.get(
                    str(pending_data.get("id", ""))
                )

                try:
                    quantity = int(
                        pending_data.get("quantity", 1)
                    )
                except (TypeError, ValueError):
                    quantity = 1

                if item:
                    return {
                        "reply": f"Okay. I have updated your cart for {item['name']}.",
                        "action": "remove_item",
                        "item": item,
                        "quantity": quantity,
                        "pending": None
                    }

        return {
            "reply": "There is nothing waiting for confirmation. Tell me what you would like to order.",
            "action": "clarify",
            "pending": None
        }

    # Cancel pending item confirmation.

    if re.fullmatch(
        r"(?:no|nope|cancel|stop|not now|never mind)",
        text
    ):
        return {
            "reply": "No problem. I have not changed your cart.",
            "action": "cancel_pending",
            "pending": None
        }

    # Greeting.

    if re.search(
        r"\b(?:hello|hi|hey|good morning|good evening)\b",
        text
    ):
        return {
            "reply": "Hello! Welcome to Crave and Co. You can ask me to show a food category, find a dish or help with your cart.",
            "action": "greeting",
            "pending": None
        }

    # Show cart.

    if any(phrase in text for phrase in [
        "show my cart",
        "view cart",
        "open cart",
        "my cart",
        "what is in my cart",
        "show cart"
    ]):
        return {
            "reply": "Here is your current cart.",
            "action": "show_cart",
            "pending": None
        }

    # Show total.

    if any(phrase in text for phrase in [
        "total",
        "how much",
        "bill amount",
        "cart value"
    ]):
        return {
            "reply": "I have displayed your current cart total.",
            "action": "show_total",
            "pending": None
        }

    # Food recommendations.

    if any(phrase in text for phrase in [
        "suggest",
        "recommend",
        "what should i eat",
        "something tasty",
        "surprise me"
    ]):
        suggestions = [
            MENU_BY_ID["chicken-biryani"],
            MENU_BY_ID["paneer-tikka"],
            MENU_BY_ID["veg-momos"]
        ]

        return {
            "reply": "Here are a few dishes you may like: Chicken Biryani, Paneer Tikka and Veg Momos.",
            "action": "recommend",
            "items": suggestions,
            "pending": None
        }

    # Category recognition.

    category_map = {
        "chinese": "Chinese Food",
        "non veg": "Non-Veg Food",
        "nonveg": "Non-Veg Food",
        "veg": "Veg Food",
        "vegetarian": "Veg Food",
        "cold drink": "Cold Drinks",
        "drinks": "Cold Drinks",
        "beverages": "Cold Drinks",
        "bakery": "Bakery Items"
    }

    for keyword, category in category_map.items():

        if keyword in text and any(word in text for word in [
            "show",
            "menu",
            "food",
            "items",
            "category",
            "want",
            "see"
        ]):
            return {
                "reply": f"Here is our {category} menu.",
                "action": "show_category",
                "category": category,
                "pending": None
            }

    # Remove item.

    if re.search(
        r"\b(?:remove|delete|minus|take off)\b",
        text
    ):

        item, _ = find_menu_item(text)

        if item:

            quantity = extract_quantity(text)

            return {
                "reply": f"Do you want to remove {item['name']} from your cart? Please confirm.",
                "action": "confirm_remove",
                "item": item,
                "quantity": quantity,
                "pending": {
                    "action": "remove",
                    "data": {
                        "id": item["id"],
                        "quantity": quantity
                    }
                }
            }

        return {
            "reply": "Which dish would you like me to remove? Please say its menu name.",
            "action": "clarify",
            "pending": None
        }

    # Add item.

    item, fuzzy = find_menu_item(text)

    if item:

        quantity = extract_quantity(text)

        prefix = "I think you mean " if fuzzy else ""

        return {
            "reply": (
                f"{prefix}{item['name']} at ₹{item['price']}. "
                f"Should I add {quantity} to your cart?"
            ),
            "action": "confirm_add",
            "item": item,
            "quantity": quantity,
            "pending": {
                "action": "add",
                "data": {
                    "id": item["id"],
                    "quantity": quantity
                }
            }
        }

    return {
        "reply": "Sorry, I couldn't identify that dish or request. You can say, for example, 'Show Chinese food' or 'Add two Veg Momos'.",
        "action": "clarify",
        "pending": None
    }


# ==================================================
# FLASK ROUTES
# ==================================================

@app.route("/")
def home():
    return render_template(
        "index.html",
        categories=CATEGORIES
    )


@app.route("/login")
def login():
    return render_template("login.html")


@app.route("/api/menu")
def api_menu():
    return jsonify({
        "categories": CATEGORIES,
        "items": MENU
    })


@app.route("/api/assistant", methods=["POST"])
def api_assistant():

    data = request.get_json(silent=True) or {}

    response = assistant_response(
        data.get("message", ""),
        data.get("cart", []),
        data.get("pending")
    )

    return jsonify(response)


# ==================================================
# PLACE ORDER
# ==================================================

@app.route("/place_order", methods=["POST"])
def place_order():

    data = request.get_json(silent=True) or request.form

    customer_name = str(
        data.get("customer_name", "")
    ).strip()

    address = str(
        data.get("address", "")
    ).strip()

    phone_number = re.sub(
        r"\D",
        "",
        str(data.get("phone_number", data.get("phone", "")))
    )

    # Accept 10 digits, +91 followed by 10 digits,
    # or a local number beginning with 0.

    if len(phone_number) == 12 and phone_number.startswith("91"):
        phone_number = phone_number[2:]

    elif len(phone_number) == 11 and phone_number.startswith("0"):
        phone_number = phone_number[1:]

    if (
        not customer_name
        or not address
        or not re.fullmatch(r"\d{10}", phone_number)
    ):
        return jsonify({
            "error": "Please enter your full name, valid 10 digit mobile number and delivery address."
        }), 400

    items = data.get("items")

    if isinstance(items, str):
        try:
            items = json.loads(items)
        except json.JSONDecodeError:
            items = []

    if not isinstance(items, list) or not items:
        return jsonify({
            "error": "Your cart is empty. Please add food items first."
        }), 400

    clean_items = []
    total = 0
    quantity_total = 0

    for entry in items:

        if not isinstance(entry, dict):
            return jsonify({
                "error": "Invalid cart item."
            }), 400

        item_id = str(entry.get("id", ""))
        menu_item = MENU_BY_ID.get(item_id)

        try:
            quantity = int(entry.get("quantity", 0))
        except (TypeError, ValueError):
            quantity = 0

        if (
            not menu_item
            or quantity < 1
            or quantity > 20
        ):
            return jsonify({
                "error": "One of the cart items or quantities is invalid. Please review your cart."
            }), 400

        line_total = menu_item["price"] * quantity

        clean_items.append({
            "id": item_id,
            "name": menu_item["name"],
            "quantity": quantity,
            "price": menu_item["price"],
            "line_total": line_total
        })

        total += line_total
        quantity_total += quantity

    product_summary = ", ".join(
        f"{item['name']} x{item['quantity']}"
        for item in clean_items
    )

    with connect_db() as conn:

        cursor = conn.execute(
            """
            INSERT INTO orders (
                product_name,
                quantity,
                customer_name,
                phone_number,
                address,
                order_details,
                total_amount,
                order_status,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                product_summary,
                quantity_total,
                customer_name,
                phone_number,
                address,
                json.dumps(clean_items),
                total,
                "Placed",
                datetime.now().isoformat(timespec="seconds")
            )
        )

        order_id = cursor.lastrowid

    return jsonify({
        "message": "Your order has been placed successfully!",
        "order_id": order_id,
        "total": total
    })


# ==================================================
# ADMIN PAGE
# ==================================================

@app.route("/admin")
def admin():

    with connect_db() as conn:

        orders = conn.execute(
            "SELECT * FROM orders ORDER BY id DESC"
        ).fetchall()

    return render_template(
        "admin.html",
        orders=orders
    )


# ==================================================
# RUN APPLICATION
# ==================================================

if __name__ == "__main__":
    app.run(debug=True)