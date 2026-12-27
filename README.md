# LConnect — Let's Connect

A full-stack learning-focused social networking platform built with the **MERN stack + Vite**. Track daily learning habits, publish text-based technical posts and questions, create and join learning communities, interact anonymously with strict backend privacy enforcement, and moderate safely through a completely separate audited Admin Console.

## All 8 Development Phases Complete
- [x] **Phase 1:** Initial Setup (MERN + Vite, Tailwind, Helmet, CORS, rate limit, sanitizer, static SVG assets)
- [x] **Phase 2:** Authentication (Signup, Login, Logout, HttpOnly JWT + CSRF, bcryptjs, Nodemailer 15-min password reset, `tokenVersion` revocation)
- [x] **Phase 3:** Daily Learning Tracker (CRUD, Private/Public visibility, calendar history, streaks, weekly/monthly/category analytics)
- [x] **Phase 4:** Social Features (Feed filters, text-only posts, **Guest anonymous posts & comments**, likes, follows, profiles, avatar picker, learning-to-post conversion, reporting)
- [x] **Phase 5:** Groups / Learning Communities (Public/private groups, predefined covers, join requests & approvals, anonymous group discussions)
- [x] **Phase 6:** Admin Dashboard (Separate dark console & RBAC, metrics, user suspend/block/reactivate/delete, **on-demand audited Guest author reveal**, reports queue, immutable audit logs)
- [x] **Phase 7:** Notifications & Legal (Privacy-masked notifications + Terms, Privacy Policy, Community Guidelines, Disclaimer)
- [x] **Phase 8:** Testing & Finalization (Automated 20-check security, privacy & logic suite + final docs)

## Quick Start

### 1. Configure Environment
Copy `.env.example` to `server/.env` and fill in your local values (never commit `server/.env`):
```env
MONGODB_URI=mongodb://127.0.0.1:27017/lconnect
JWT_SECRET=<long-random-secret-min-32-chars>
COOKIE_SECRET=<separate-random-secret>
CLIENT_URL=http://localhost:5173
SERVER_PORT=5000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=LConnect <your_email@gmail.com>
SEED_ADMIN_NAME=Platform Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=<8-to-16-chars-with-letter-number-special>
```

### 2. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 3. Seed Initial Admin Account
Admin accounts cannot be created via public signup. Create one using:
```bash
npm run seed:admin
```

### 4. Run Locally
```bash
npm run dev
```
- **User App:** `http://localhost:5173` (`/app/home`, `/app/learning`, `/app/explore`, `/app/groups`, `/app/notifications`, `/app/profile`, `/app/settings`)
- **Admin Console:** `http://localhost:5173/admin/login` (`/admin/dashboard`, `/admin/users`, `/admin/posts`, `/admin/comments`, `/admin/groups`, `/admin/reports`, `/admin/audit-logs`, `/admin/settings`)
- **Legal Policies:** `/legal/terms`, `/legal/privacy`, `/legal/guidelines`, `/legal/disclaimer`
- **Backend API:** `http://localhost:5000/api` (`GET /api/health`)

### 5. Verification & Build
```bash
npm run test:security   # Runs 20 automated security, privacy, DTO, streak & HTTP guard checks
npm run build           # Production Vite build in client/dist
```

## Anonymous Privacy & Selective Auditing
- `Post.user` and `Comment.user` **always** store the actual registered author ObjectId in MongoDB.
- Public APIs pass every record through strict DTO serializers (`socialSerializer.js`, `notificationSerializer.js`, `userSerializer.js`), returning `{ author: { name: "Guest", avatar: "/avatars/anonymous.svg" } }` with zero author ID, email, or profile link leakage.
- In the Admin Console, anonymous authors remain **masked by default** in list views. Clicking **Reveal Author** hits a dedicated `POST /api/admin/anonymous-{posts|comments}/:id/reveal-author` endpoint that persists an append-only audit log **before** returning identity (`strict: true`).
- Audit logs record **only high-impact administrative events**: admin logins/failures, user suspend/block/reactivate/delete, Guest identity reveals, admin post/comment/group deletions, and report decisions. There are no edit or delete endpoints for audit logs.

## Platform Scope Note
Image and video uploads are intentionally excluded from this release (no Multer/Cloudinary/file storage dependencies). Predefined static SVG avatars and group covers are served from `client/public/avatars/` and `client/public/covers/`.
