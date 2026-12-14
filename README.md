# Nestify

Nestify is a full-stack rental-property discovery app built with **Node.js, Express, EJS, MongoDB, and Mongoose**. Its server-rendered pages use HTML, CSS, and vanilla JavaScript; this repository does **not** use React.

## Features

- Browse sample rental listings across Indian cities
- Search and filter listings, view property details, and save favourites
- Register and sign in as a tenant or owner
- Submit property inquiries and visit requests
- Run with MongoDB or use the in-memory sample-property fallback

## Tech stack

- Node.js and Express
- EJS templates, HTML, CSS, and vanilla JavaScript
- MongoDB and Mongoose
- `express-session` for sessions and `bcryptjs` for password hashing

## Run locally

### Requirements

- Node.js 18 or later
- MongoDB is optional; without a database, the app uses sample property data in memory

### Install and configure

```bash
git clone https://github.com/2432594pushpendra-creator/nestify.git
cd nestify
npm install
cp .env.example .env
```

Set `SESSION_SECRET` in `.env` to a unique random value before using the app. For example, generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set `MONGODB_URI` to your local MongoDB URL or Atlas connection string to enable database-backed accounts and listings. Leave it unset to use the sample-property fallback.

### Start

```bash
npm run dev
```

Open <http://localhost:3000>. `npm start` starts the same server without the development watcher.

## Seed sample listings

```bash
npm run seed
```

**Warning:** the seed command deletes all existing property records before inserting sample properties. It preserves user accounts. Do not run it against a production database.

## Deployment

There is no live demo currently. To deploy, use a Node.js host, configure `PORT`, `NODE_ENV=production`, `MONGODB_URI`, and a strong unique `SESSION_SECRET` in the host's environment settings, then use `npm start`. Configure a persistent session store before production use; the default Express memory store is intended for local/demo use. Do not commit `.env` files or share database credentials.

## Screenshots

Screenshots and a hosted demo will be added after the app is deployed.

## License

Educational project.
