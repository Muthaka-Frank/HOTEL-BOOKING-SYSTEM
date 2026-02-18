const API_URL = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    fetchRooms();
    setupModal();
    setupForm();
});

async function fetchRooms() {
    const container = document.getElementById('rooms-container');
    try {
        const response = await fetch(`${API_URL}/rooms`);
        if (!response.ok) throw new Error('Failed to fetch rooms');
        const rooms = await response.json();
        
        container.innerHTML = ''; // Clear loading
        
        if (rooms.length === 0) {
            container.innerHTML = '<p>No rooms available at the moment.</p>';
            return;
        }

        rooms.forEach(room => {
            const card = createRoomCard(room);
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<p>Error loading rooms. Please try again later.</p>';
    }
}

function createRoomCard(room) {
    const div = document.createElement('div');
    div.className = 'room-card';
    div.innerHTML = `
        <img src="${room.image_url}" alt="${room.title}" class="room-image">
        <div class="room-details">
            <h3>${room.title}</h3>
            <p>${room.description}</p>
            <div class="room-footer">
                <span class="price">$${room.price} / night</span>
                <button class="book-btn" onclick="openBookingModal('${room.id}', '${room.title}', ${room.price})">Book Now</button>
            </div>
        </div>
    `;
    return div;
}

// Global modal handlers
const modal = document.getElementById('booking-modal');
let currentRoomPrice = 0;

window.openBookingModal = (roomId, roomTitle, price) => {
    document.getElementById('modal-room-title').textContent = `Book: ${roomTitle}`;
    document.getElementById('room-id').value = roomId;
    currentRoomPrice = price;
    updateTotal();
    modal.style.display = 'flex';
};

function setupModal() {
    const closeBtn = document.querySelector('.close-modal');
    closeBtn.onclick = () => {
        modal.style.display = 'none';
        document.getElementById('booking-form').reset();
    };

    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
    
    // Update price on date change
    document.getElementById('check-in').addEventListener('change', updateTotal);
    document.getElementById('check-out').addEventListener('change', updateTotal);
}

function updateTotal() {
    const checkIn = document.getElementById('check-in').value;
    const checkOut = document.getElementById('check-out').value;
    const totalSpan = document.getElementById('total-price');
    
    if (checkIn && checkOut) {
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays > 0) {
            const total = diffDays * currentRoomPrice;
            totalSpan.textContent = `$${total.toFixed(2)}`;
        } else {
            totalSpan.textContent = '$0.00';
        }
    } else {
        totalSpan.textContent = '$0.00';
    }
}

function setupForm() {
    const form = document.getElementById('booking-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        try {
            const response = await fetch(`${API_URL}/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                alert('Booking Confirmed! Thank you for choosing LuxeStay.');
                modal.style.display = 'none';
                form.reset();
            } else {
                const errorData = await response.json();
                alert(`Booking Failed: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please check your connection.');
        } finally {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        }
    });
}
