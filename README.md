# 📋 Notice Board

A full-stack CRUD Notice Board application built with **Next.js (Pages Router)**, **Prisma**, **PostgreSQL**, and **Tailwind CSS**, deployed on **Vercel**.

![Next.js](https://img.shields.io/badge/Next.js-Pages_Router-black?logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?logo=tailwindcss)
![Vercel](https://img.shields.io/badge/Vercel-Deployed-000?logo=vercel)

---

## 🚀 Live Demo

**Vercel**: [https://notice-board-theta.vercel.app/](https://notice-board-theta.vercel.app/)

---

## ✨ Features

- **Create** notices with title, body, category, priority, publish date, and optional image URL
- **Read** all notices displayed as responsive cards (1 → 2 → 3 columns)
- **Update** notices through a pre-populated edit form
- **Delete** notices with a confirmation modal
- **Urgent-first ordering** using Prisma `orderBy` (database-level sorting, not client-side)
- **Red "Urgent" badge** with pulse animation on urgent notices
- **Server-side validation** in API routes (not browser-only)
- **Responsive UI** — works on phones and desktops
- **Dark mode** glassmorphism design with smooth animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js (Pages Router) |
| Database ORM | Prisma |
| Database | PostgreSQL (Neon / TiDB / Supabase) |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel (Hobby tier) |
| Language | TypeScript |

---

## 📦 How to Run Locally

### Prerequisites

- **Node.js** v18+ and **npm**
- A hosted PostgreSQL database (recommended: [Neon](https://neon.tech) — free tier)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/notice-board.git
   cd notice-board
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your database connection string:
   ```
   DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
   ```

4. **Run database migrations**
   ```bash
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 API Routes

| Method | Endpoint | Description | Status Codes |
|--------|----------|-------------|-------------|
| `GET` | `/api/notices` | List all notices (urgent first) | 200 |
| `POST` | `/api/notices` | Create a new notice | 201, 400 |
| `GET` | `/api/notices/:id` | Get a single notice | 200, 404 |
| `PUT` | `/api/notices/:id` | Update a notice | 200, 400, 404 |
| `DELETE` | `/api/notices/:id` | Delete a notice | 200, 404 |

### Validation (Server-Side)

- `title` — required, non-empty, max 255 characters
- `body` — required, non-empty
- `category` — must be `EXAM`, `EVENT`, or `GENERAL`
- `priority` — must be `NORMAL` or `URGENT`
- `publishDate` — must be a valid date
- `imageUrl` — must be a valid URL (optional)

---

## 🗄️ Database Schema

```prisma
model Notice {
  id          Int      @id @default(autoincrement())
  title       String   @db.VarChar(255)
  body        String   @db.Text
  category    Category @default(GENERAL)
  priority    Priority @default(NORMAL)
  publishDate DateTime @default(now())
  imageUrl    String?  @db.VarChar(2048)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum Category { EXAM, EVENT, GENERAL }
enum Priority { NORMAL, URGENT }
```

---

## 🚀 Deployment (Vercel)

1. Push your code to a **public GitHub repository**
2. Go to [vercel.com](https://vercel.com) → Import your repository
3. Add environment variable: `DATABASE_URL` = your database connection string
4. Deploy — Prisma generates the client automatically via `postinstall`

---

## 💡 What I Would Improve with More Time

- **Authentication & Authorization**: Add user login so only authorized users can create, edit, or delete notices. Use NextAuth.js with role-based access control.
- **Pagination & Search**: Add server-side pagination for large numbers of notices and a search/filter bar by category, priority, or keyword.
- **Image Uploads**: Replace URL-based images with actual file uploads using a service like AWS S3 or Cloudinary.
- **Rich Text Editor**: Replace the plain textarea with a rich text editor (like TipTap or Slate) for formatted notice bodies.
- **Real-time Updates**: Use WebSockets or Server-Sent Events to push new notices to all connected clients in real time.

---

## 🤖 AI Usage

This project was built with the assistance of **AI coding tools**:

- **Code Generation**: AI was used to scaffold the project structure, generate boilerplate code for API routes, components, and pages. Each generated piece was reviewed and customized.
- **Styling**: AI helped create the glassmorphism design system, custom animations, and responsive layout patterns.
- **Documentation**: This README was co-written with AI assistance for clarity and completeness.
- **Debugging**: AI helped identify and fix issues during development, such as Prisma client singleton patterns and Next.js Pages Router configuration.

All AI-generated code was reviewed, understood, and modified as needed. The architectural decisions (database schema, API design, component structure) were made with human judgment.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
