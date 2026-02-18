from flask import Flask, jsonify, request
from flask_cors import CORS
from db import get_session
import uuid
from datetime import datetime

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

session = get_session()

@app.route('/api/rooms', methods=['GET'])
def get_rooms():
    if not session:
        return jsonify({"error": "Database connection failed"}), 500
    
    rows = session.execute("SELECT * FROM rooms")
    rooms = []
    for row in rows:
        rooms.append({
            "id": str(row.id),
            "title": row.title,
            "description": row.description,
            "price": float(row.price) if row.price else 0.0,
            "image_url": row.image_url,
            "capacity": row.capacity
        })
    return jsonify(rooms)

@app.route('/api/bookings', methods=['POST'])
def create_booking():
    if not session:
        return jsonify({"error": "Database connection failed"}), 500
        
    data = request.json
    
    # Simple validation
    required_fields = ['room_id', 'guest_name', 'guest_email', 'check_in_date', 'check_out_date']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    try:
        booking_id = uuid.uuid4()
        created_at = datetime.now()
        
        # Convert date strings to date objects if necessary, or let driver handle ISO strings if formatted correctly
        # Cassandra driver handles standard ISO strings for 'date' type often, but explicit parsing is safer.
        # Format assumed: YYYY-MM-DD
        
        query = """
            INSERT INTO bookings (id, room_id, guest_name, guest_email, check_in_date, check_out_date, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        session.execute(query, (
            booking_id,
            uuid.UUID(data['room_id']), # Ensure UUID format
            data['guest_name'],
            data['guest_email'],
            datetime.strptime(data['check_in_date'], '%Y-%m-%d').date(),
            datetime.strptime(data['check_out_date'], '%Y-%m-%d').date(),
            created_at
        ))
        
        return jsonify({"message": "Booking successful", "booking_id": str(booking_id)}), 201

    except Exception as e:
        print(f"Error creating booking: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    if not session:
        return jsonify({"error": "Database connection failed"}), 500
    
    rows = session.execute("SELECT * FROM bookings")
    bookings = []
    for row in rows:
        bookings.append({
            "id": str(row.id),
            "room_id": str(row.room_id) if row.room_id else None,
            "guest_name": row.guest_name,
            "guest_email": row.guest_email,
            "check_in_date": str(row.check_in_date),
            "check_out_date": str(row.check_out_date),
            "created_at": str(row.created_at)
        })
    return jsonify(bookings)

@app.route('/api/rooms', methods=['POST'])
def add_room():
    if not session:
        return jsonify({"error": "Database connection failed"}), 500
        
    data = request.json
    required_fields = ['title', 'description', 'price', 'image_url', 'capacity']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400
            
    try:
        room_id = uuid.uuid4()
        query = """
            INSERT INTO rooms (id, title, description, price, image_url, capacity)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        session.execute(query, (
            room_id,
            data['title'],
            data['description'],
            float(data['price']),
            data['image_url'],
            int(data['capacity'])
        ))
        return jsonify({"message": "Room added successfully", "id": str(room_id)}), 201
    except Exception as e:
        print(f"Error adding room: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/rooms/<string:room_id>', methods=['DELETE'])
def delete_room(room_id):
    if not session:
        return jsonify({"error": "Database connection failed"}), 500
        
    try:
        # Verify if room exists (optional but good practice)
        # For simplicity, we just delete
        query = "DELETE FROM rooms WHERE id = %s"
        session.execute(query, (uuid.UUID(room_id),))
        return jsonify({"message": "Room deleted successfully"}), 200
    except Exception as e:
        print(f"Error deleting room: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
