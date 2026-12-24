# Chika Kids Store & Admin (site-web)

Full-stack project with a Node.js / Express / PostgreSQL backend and HTML/CSS/JS frontend.

## Project Structure
- chika-kids/chika-kids/backend — API routes, controllers (adminController.js), models, migrations, email/audit utilities
- chika-kids/chika-kids/frontend — Storefront pages and admin panels (admin-settings.html, admin-login.html, admin-dashboard.html)

## Backend Setup
cd chika-kids/chika-kids/backend
npm install
cp .env.example .env
# Fill in DB, JWT_SECRET, and SMTP/email variables
node src/server.js

## Security Note
Do not commit .env, logs/, or plain-text credentials to Git.
