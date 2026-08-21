# Ogilloflex Car Hire — Senior Developer QA Review

## Scope

Customer booking flow, MongoDB persistence architecture, vehicle availability, admin authentication, fleet management, bookings, enquiries, API validation and frontend/static integration.

## Checks completed

- Node.js syntax validation passed for `server.js`, `public/app.js` and `public/admin.js`.
- All expected admin DOM IDs referenced by the admin JavaScript were checked; no missing direct ID references were found.
- Customer/admin old-brand scan passed: no `Autoflex` references remain.
- Customer bookings do not require authentication.
- Admin routes require an authenticated session cookie.
- Admin password is stored as an scrypt hash rather than plaintext in MongoDB.
- Session tokens are stored hashed and expire automatically through a MongoDB TTL index.
- Login attempts are throttled after repeated failures.
- Booking price is recalculated server-side from the selected vehicle's database price.
- Booking dates are validated server-side and past pickup dates are rejected.
- Booking date locks use a unique MongoDB index to prevent two bookings from claiming the same vehicle/date.
- Booking and date-lock writes are wrapped in a MongoDB transaction.
- Admin booking date/status changes also update date locks transactionally.
- Admin vehicle editing does not expose MongoDB `_id` to the public API.
- Customer-rendered vehicle fields are HTML-escaped before insertion into `innerHTML`.
- API errors return controlled JSON responses instead of stack traces to customers.
- Security headers are applied globally.
- `.env` is ignored and secrets are not included in the project archive.

## Manual production tests to run after Atlas connection

1. `GET /api/health` returns HTTP 200 and `database: mongodb`.
2. `GET /api/cars` returns the seeded fleet.
3. Submit a valid guest booking and confirm it appears in `/admin`.
4. Submit the same vehicle/date combination again and confirm HTTP 409.
5. Change a booking to `cancelled` and verify the dates become bookable again.
6. Confirm a booking and verify it remains locked.
7. Change a confirmed booking's dates and verify the old dates are released and the new dates are locked.
8. Log in with the admin credentials and verify `/api/admin/*` is inaccessible after logout.
9. Enter five incorrect admin passwords and confirm temporary throttling.
10. Add/edit a vehicle and verify the public fleet reflects the change.
11. Create an enquiry and change its status in the admin panel.
12. Verify WhatsApp opens with the booking reference and customer details once a real WhatsApp number is configured.

## Production notes

- MongoDB Atlas must allow the deployment server's network access.
- Use a strong `SESSION_SECRET` and admin password.
- Use HTTPS in production so the admin session cookie is sent with the `Secure` attribute.
- Replace the placeholder WhatsApp number and contact details.
- For multi-instance deployment, move login throttling to a shared store such as Redis.
- Add monitoring, backups and an audit log before high-volume operation.
