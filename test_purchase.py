
import requests
import json

BASE_URL = "http://localhost:8000"

def test_purchase():
    # 1. Register
    email = "test_purchase_qty@example.com"
    password = "password123"
    
    print(f"Registering {email}...")
    reg_res = requests.post(f"{BASE_URL}/register", json={
        "name": "Test User",
        "email": email,
        "password": password
    })
    
    # It might fail if user exists, that's fine, proceed to login
    print("Registration status:", reg_res.status_code, reg_res.text)

    # 2. Login
    print("Logging in...")
    login_res = requests.post(f"{BASE_URL}/login", json={
        "email": email,
        "password": password
    })
    
    if login_res.status_code != 200:
        print("Login failed:", login_res.text)
        return

    token = login_res.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Check Initial Cards
    user_res = requests.get(f"{BASE_URL}/user/{email}", headers=headers)
    initial_cards = int(user_res.json().get("pvt_cards", 0))
    print(f"Initial cards: {initial_cards}")

    # 4. Purchase Cards (Quantity = 5)
    qty = 5
    print(f"Purchasing {qty} cards...")
    buy_res = requests.post(f"{BASE_URL}/user/purchase-cards", json={
        "email": email,
        "quantity": qty
    }, headers=headers)
    
    print("Purchase response:", buy_res.json())

    # 5. Verify Final Cards
    user_res_final = requests.get(f"{BASE_URL}/user/{email}", headers=headers)
    final_cards = int(user_res_final.json().get("pvt_cards", 0))
    print(f"Final cards: {final_cards}")
    
    if final_cards == initial_cards + qty:
        print("SUCCESS: Card quantity updated correctly!")
    else:
        print("FAILURE: Card quantity did not update correctly.")

if __name__ == "__main__":
    try:
        test_purchase()
    except Exception as e:
        print(f"Test failed with error: {e}")
