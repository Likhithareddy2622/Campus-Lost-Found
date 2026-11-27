# Campus Connect - Frontend

## Included pages
- index.html — homepage
- login.html / register.html — account access
- items.html — browse/search listings
- report-item.html — create lost/found report
- item-details.html — view a listing
- dashboard.html — user's reports and claims
- profile.html — account profile
- submit-claim.html — submit a claim
- admin.html — admin overview

## Folder placement
Copy the `frontend` folder into your existing project:
campus-lost-and-found/
  backend/
  frontend/
    index.html
    ...

Keep your existing backend folder and `.env` file. Do not replace or upload `.env`.

## Run
Start your existing backend from its backend directory, then visit:
http://localhost:5000

## API assumptions
The frontend uses these endpoints based on the routes referenced in the existing project pages:
- POST /api/auth/login
- POST /api/auth/register
- GET /api/auth/me
- PUT /api/auth/me (profile update)
- GET /api/items
- GET /api/items/:id
- POST /api/items
- GET /api/claims/my
- POST /api/claims
- GET /api/claims
- GET /api/admin/dashboard

Your backend may use different route names or response shapes. If an endpoint differs, the relevant frontend request needs to be adjusted to match your backend. This package does not replace the backend, database models, authentication middleware, or server configuration.
