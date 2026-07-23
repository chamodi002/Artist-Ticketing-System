#  Artist Website & Event Ticketing Platform

A full-stack web application that enables users to discover artist events, book tickets online, and manage their bookings. The platform also includes a secure administrative dashboard for managing events, ticket inventory, and customer bookings.

---

##  Overview

The **Artist Website & Event Ticketing Platform** is designed to provide a seamless event booking experience for customers while giving administrators the tools needed to efficiently manage events and bookings.

The project follows a modern client-server architecture with a **Next.js** frontend, **FastAPI** backend, and **MongoDB Atlas** database.

---

##  Features

### Public Users

- Browse upcoming events
- View event details
- Book tickets online
- Select ticket tiers
- Receive booking confirmation
- Search bookings using a booking reference

### Administrator

- Secure administrator login using JWT authentication
- Create and manage events
- Update event information
- View customer bookings
- Verify bookings
- Manage ticket availability

---

##  Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios

### Backend

- FastAPI
- Python
- Pydantic
- JWT Authentication
- Uvicorn

### Database

- MongoDB Atlas

### Tools

- Git
- GitHub
- Visual Studio Code
- Postman

---

##  System Architecture

```
User
   │
   ▼
Next.js Frontend
   │
REST API
   │
   ▼
FastAPI Backend
   │
JWT Authentication
   │
   ▼
MongoDB Atlas
```

---

##  Project Structure

```
Artist-Ticketing-System
│
├── Artist/
│   └── Artist/
│       ├── app/
│       ├── main.py
│       ├── seed.py
│       └── seed_admin.py
│
├── artist-front/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   └── package.json
│
└── README.md
```

---

##  Getting Started

### Clone the Repository

```bash
git clone https://github.com/chamodi002/Artist-Ticketing-System.git
cd Artist-Ticketing-System
```

---

## Backend Setup

```bash
cd Artist/Artist
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it (Windows):

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the backend:

```bash
uvicorn main:app --reload
```

Backend URL:

```
http://127.0.0.1:8000
```

---

## Frontend Setup

```bash
cd artist-front
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Frontend URL:

```
http://localhost:3000
```

---

## Environment Variables

Create a `.env` file in the backend project.

```env
MONGO_URI=your_mongodb_connection_string
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

---

## Screenshots

You can add screenshots here, such as:

- Home Page
- Events Page
- Event Details
- Checkout
- Booking Confirmation
- Admin Login
- Admin Dashboard
- Event Management
- Booking Management

---

## Future Improvements

- Online payment gateway integration
- Email confirmation
- QR code tickets
- Event analytics dashboard
- Artist profile management
- Seat selection
- Notification system

---

## Author

**Chamodi Rajapaksha**

GitHub: https://github.com/chamodi002

---

## License

This project is available for learning, demonstration, and portfolio purposes.
