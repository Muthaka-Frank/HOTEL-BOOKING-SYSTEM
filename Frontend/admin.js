const API_URL = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupModal();
    setupForm();

    // Initial load
    fetchBookings();
});

function setupTabs() {
    const tabs = document.querySelectorAll('.sidebar nav li');
    const sections = document.querySelectorAll('section');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active-section'));

            // Add active to current
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            document.getElementById(`${targetId}-section`).classList.add('active-section');

            // Fetch data based on tab
            if (targetId === 'bookings') fetchBookings();
            if (targetId === 'rooms') fetchRooms();
        });
    });
}

async function fetchBookings() {
    const tbody = document.querySelector('#bookings-table tbody');
    tbody.innerHTML = '<tr><td colspan="7">Loading...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();

        tbody.innerHTML = '';
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7">No bookings found.</td></tr>';
            return;
        }

        bookings.forEach(booking => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${booking.id.substring(0, 8)}...</td>
                <td>${booking.guest_name}</td>
                <td>${booking.guest_email}</td>
                <td>${booking.room_id ? booking.room_id.substring(0, 8) + '...' : 'N/A'}</td>
                <td>${booking.check_in_date}</td>
                <td>${booking.check_out_date}</td>
                <td>${new Date(booking.created_at).toLocaleDateString()}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="color:red">Error loading data.</td></tr>';
    }
}

async function fetchRooms() {
    const tbody = document.querySelector('#rooms-table tbody');
    tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/rooms`);
        const rooms = await response.json();

        tbody.innerHTML = '';
        if (rooms.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5">No rooms found.</td></tr>';
            return;
        }

        rooms.forEach((room) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${room.image_url}" class="room-thumb" alt="Room"></td>
                <td>${room.title}</td>
                <td>$${room.price}</td>
                <td>${room.capacity}</td>
                <td>
                    <button class="btn-danger" onclick="deleteRoom('${room.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching rooms:', error);
        tbody.innerHTML = '<tr><td colspan="5" style="color:red">Error loading data.</td></tr>';
    }
}

// Modal Handlers
const modal = document.getElementById('add-room-modal');

window.openAddRoomModal = () => {
    modal.style.display = 'flex';
};

function setupModal() {
    const closeBtn = document.querySelector('.close-modal');
    closeBtn.onclick = () => {
        modal.style.display = 'none';
        document.getElementById('add-room-form').reset();
    };

    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
}

function setupForm() {
    const form = document.getElementById('add-room-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = "Adding...";

        try {
            const response = await fetch(`${API_URL}/rooms`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                alert('Room added successfully');
                modal.style.display = 'none';
                form.reset();
                fetchRooms(); // Refresh list
            } else {
                const err = await response.json();
                alert(`Error: ${err.error}`);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to add room.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = "Add Room";
        }
    });
}

window.deleteRoom = async (id) => {
    if (!confirm('Are you sure you want to delete this room?')) return;

    try {
        const response = await fetch(`${API_URL}/rooms/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchRooms(); // Refresh list
        } else {
            alert('Failed to delete room');
        }
    } catch (error) {
        console.error(error);
        alert('Error deleting room');
    }
};
