# REST API

Import [openapi.json](openapi.json) into an OpenAPI viewer for methods and paths. The base URL through Vite is http://127.0.0.1:3000/api/v1. The API also listens on port 8080. All examples below omit the prefix.

Include credentials, Content-Type application/json for JSON requests and X-MyMate set to 1 on writes. Let the browser set the boundary for FormData. Use a cookie jar in a REST client. The webhook instead requires the Razorpay signature over the raw request bytes.

```js
const call = async (path, method = 'GET', body) => {
  const response = await fetch('/api/v1/' + path, {
    method, credentials: 'include',
    headers: {'X-MyMate': '1', 'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.code + ' ' + result.message)
  return result.data
}
await call('auth/login', 'POST', {email:'arsh@mymate.test', password:'MyMate-demo-2026'})
const page = await call('mentors?q=Rahul&skill=Java&sort=rating&page=1&limit=9')
const profile = await call('mentors/' + page.items[0]._id)
const mock = profile.services.find(s => s.title === 'Java mock interview')
const slots = await call('availability/' + mock._id)
```

Successful JSON uses success, message and data. Errors include success false, code and message. Common codes include AUTH_REQUIRED, INVALID and SLOT_UNAVAILABLE. List data includes items, page, limit and total. Use 1-based pages of 1–100 items. Categories and computed slot arrays are bounded lookup values.

| Operation | Body or query |
| --- | --- |
| POST auth/register, auth/login, auth/logout | Register uses name, email, password. Omit name for login. Logout has no fields. GET auth/session returns the current user or null. |
| PATCH users/me | name and IANA zone |
| GET mentors | q, company, industry, skill, category, years, min and max in paise, rating, available in days, saved=true, sort (price, rating, experience, newest, soonest) |
| POST mentors | {profile,service,schedule} as below. Publishes atomically. |
| GET or PUT mentors/me | Read or replace your professional fields. PATCH with {published:false} hides a profile. |
| PUT or DELETE saved-experts/:id | Mentor ID. GET mentors?saved=true lists bookmarks. |
| GET or POST services, PATCH services/:id | Own services. Send active false to retire a service. |
| GET or PUT availability | Own recurring schedule and exceptions. GET availability/:id uses a service ID. |
| POST bookings | Multipart service, start (UTC), disclosure "true", resume PDF, role, level, company, description, topics, instructions. Mock interview requires resume, role, level and topics. |
| GET bookings | incoming=true for host, optional status and id. GET bookings/:id for detail. GET files/:id streams the private PDF. |
| POST payments/:id/order, verify or simulate | Booking ID. For verify send razorpay_order_id, razorpay_payment_id, razorpay_signature. GET payments lists your transactions. |
| POST bookings/:id/cancel, reschedule or complete | Only reschedule needs a body, {start}. GET bookings/:id/slots uses the original duration. |
| GET meetings/:id, POST meetings/:id/retry | Booking ID, participants only. |
| GET reviews, POST reviews | GET with mentor ID in mentor. POST booking, integer rating 1–5 and feedback. |
| GET notifications, PATCH notifications/:id/read or notifications/read | Own records. GET returns unread count. |
| GET earnings, GET or POST payouts | Own statement, simulated payout history or simulated settlement. |
| GET config | Public integration flags and policy. No credentials. |

Example onboarding body

```json
{
  "profile":{"name":"Anil Sen","company":"Example","designation":"Developer","years":5,"industry":"IT","bio":"I teach Java","languages":["Hindi"],"skills":["Java"],"specializations":["APIs"],"categories":["Technical lesson"]},
  "service":{"title":"API design","description":"Build a Java API","category":"Technical lesson","skills":["Java"],"price":60000,"duration":45,"agenda":"Implement one route"},
  "schedule":{"zone":"Asia/Kolkata","notice":60,"advance":30,"weekly":[{"day":1,"start":"18:00","end":"21:00"}],"exceptions":[{"date":"2027-01-04","ranges":[]}]}
}
```

The authoritative schemas are in backend/utils and backend/routes. The OpenAPI index describes endpoints and common response types. Complex JSON request bodies use the examples above.
