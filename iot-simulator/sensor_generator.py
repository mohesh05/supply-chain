import requests
import random
import time

URL = "http://127.0.0.1:5000/update_tracking"

locations = ["Chennai", "Bangalore", "Hyderabad", "Mumbai"]

while True:
    data = {
        "shipment_id": 1,
        "location": random.choice(locations),
        "temperature": random.uniform(20, 35)
    }

    requests.post(URL, json=data)
    print("Sent:", data)
    
    time.sleep(5)
