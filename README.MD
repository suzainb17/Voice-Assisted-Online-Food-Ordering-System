
# Crave & Co. — Voice-Assisted Online Food Ordering System

A Flask + SQLite food-ordering project with a browser voice interface, Python intent handling, category-based menu, cart and checkout.

## Features

- Animated and responsive home page.
- Separate Chinese Food, Non-Veg Food, Veg Food, Cold Drinks and Bakery Items categories.
- Menu search and food cards.
- Add to cart and quantity controls.
- Voice ordering and typed commands.
- Python-based intent recognition.
- Food recommendations.
- Confirmation before adding or removing food.
- SQLite order storage.
- Admin order list.

## Requirements

- Python 3.10 or newer
- Google Chrome recommended for voice recognition.

## Installation

1. Extract the ZIP folder.
2. Open the project in VS Code.
3. Open the terminal.

Create virtual environment:

    python -m venv venv

Activate environment:

    venv\Scripts\activate

Install requirements:

    pip install -r requirements.txt

Run application:

    python app.py

Open browser:

    http://127.0.0.1:5000

Admin page:

    http://127.0.0.1:5000/admin

## Voice Commands

- Hello
- Show Chinese food
- Show non veg food
- Show bakery items
- I want chicken biryani
- Add two veg momos
- Remove burger
- Show my cart
- What is my total?
- Suggest something tasty
- Place my order

## Basic AI / NLP

The browser converts speech into text.

The text is sent to Flask through the /api/assistant endpoint.

Python processes the text, identifies the customer's intent and returns an action.

The frontend performs the requested action only after confirmation where required.

This is a lightweight rule-based NLP assistant, not a trained large language model.

## Database

SQLite stores customer orders.

Existing order records are preserved. New columns are added automatically when the application starts.

## Notes

- Allow microphone access in Chrome.
- Voice recognition requires browser support.
- Typed commands are available as an alternative.
- Food images require an internet connection.
- Login is currently a placeholder.
- Online payment is not implemented.
