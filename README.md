# Proposal Website

Romantic date proposal flow with MongoDB-backed itinerary storage.

## Setup

1. Copy `.env.example` to `.env` and set your MongoDB connection string:

```bash
cp .env.example .env
```

2. Install dependencies and start the server:

```bash
npm install
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) for the proposal site.

4. View saved submissions at [http://localhost:3000/admin](http://localhost:3000/admin).

## MongoDB

Submissions are stored in the `itineraries` collection when someone clicks **Generate Our Itinerary**. Each document includes date, time, food, dessert, drink, activity, music, message, and how many times they clicked the evasive NO button.