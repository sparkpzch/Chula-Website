# Stin-Counseling Game

A healthcare counseling simulation game for nursing students, built with Next.js 15.

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS 4, Redux Toolkit
- **Database**: PostgreSQL (Prisma ORM)
- **Local Dev**: Docker (PostgreSQL)
- **Production**: AWS Amplify + NeonDB

## Getting Started

### Prerequisites

- Node.js 20+
- Yarn
- Docker (for local database)

### Local Development

1. **Clone and install:**
   ```bash
   git clone <repo-url>
   cd chulawebsite
   yarn install
   ```

2. **Start PostgreSQL via Docker:**
   ```bash
   docker compose up -d
   ```

3. **Set up the database:**
   ```bash
   cp .env.example .env
   yarn prisma generate
   yarn prisma db push
   ```

4. **Run the dev server:**
   ```bash
   yarn dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Production Deployment (AWS Amplify)

1. Connect your repository to AWS Amplify.
2. Set the `DATABASE_URL` environment variable in Amplify to your NeonDB connection string:
   ```
   postgresql://user:password@ep-xxxx.region.aws.neon.tech/mydatabase?sslmode=require
   ```
3. Amplify will use `amplify.yml` to build and deploy automatically.

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes (users, questions, health)
│   ├── components/    # Shared UI components
│   ├── hooks/         # Custom React hooks
│   ├── store/         # Redux store & slices
│   ├── Introduction/  # Game introduction screens
│   ├── Login/         # Login/registration
│   ├── ScoreMapping/  # Score mapping screen
│   ├── quiz/          # Quiz game screens (clips, feedback)
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Home page (TOS + Privacy)
├── lib/
│   ├── prisma.ts      # Prisma client singleton
│   └── storage.ts     # Safe localStorage/sessionStorage wrappers
prisma/
├── schema.prisma      # Database schema
└── seed.sql           # Seed data
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://admin:pass@localhost:5432/mydatabase` |
