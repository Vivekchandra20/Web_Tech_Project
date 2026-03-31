# Property Listing Web Application

EstateRelay is a full-stack property listing platform that connects sellers with buyers or tenants. Sellers can register, log in, and list properties with images and precise map locations, while customers can explore nearby listings with filters.

## Tech Stack
- Frontend: React (Create React App), React Router, Leaflet
- Backend: Node.js, Express
- Database: MongoDB (Mongoose ODM)
- Auth: JWT
- File Uploads: Multer

## Project Structure
- frontend/
- backend/

## Backend Setup
1. Create a MongoDB database locally or use a hosted MongoDB instance.
2. Copy the example environment file and fill in values:
   - backend/.env.example -> backend/.env
3. Install dependencies and run the server:
   - npm install
   - npm run dev

The API runs on port 5000 by default.

## Frontend Setup
1. Copy the example environment file if you want a custom API base:
   - frontend/.env.example -> frontend/.env
2. Install dependencies and start the app:
   - npm install
   - npm start

The frontend runs on port 3000 by default.

## Key Features
- Nearby listings map and filter panel
- Seller registration and login
- Seller dashboard with listing management
- Multi-image upload with geotagged locations
- Rent or sale filtering with price and radius controls

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/properties
- POST /api/properties (auth required)
