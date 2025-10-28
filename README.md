# TaskPilot

TaskPilot is an AI assistant built with Next.js 14, Prisma, and the OpenAI API. It helps busy teams plan work, summarise communications, draft replies, and never miss reminders.

## Features

- Chat-based command hub with intent detection and tool execution
- Task & reminder management with natural language capture
- Gmail summaries and drafting assistance (demo data when disconnected)
- Google Calendar integration for availability and event creation
- Dark/light mode, notifications tray, and structured data storage via PostgreSQL

## Getting started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Google Cloud project with Gmail and Calendar APIs enabled

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill the variables:

   ```bash
   cp .env.example .env.local
   ```

3. Generate the Prisma client and apply migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Seed demo data:

   ```bash
   npm run prisma:seed
   ```

5. Run the development server:

   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` to explore TaskPilot.

### Vercel Cron

Set up a Vercel Cron job targeting `/api/cron/due-reminders` every 5 minutes to deliver reminders.

### Testing

- End-to-end: `npm test`
- Unit: `npm run test:unit`

### Security notes

- OAuth scopes are limited to Gmail readonly and Calendar full access.
- Tokens are refreshed and persisted server-side only.
- Logs avoid storing sensitive content; rate limiting guards against abuse.

### Extending providers

Providers live in `lib/providers`. Implement the interfaces in `provider-types.ts` to add new integrations.

### Screenshots

Add screenshots of the chat, tasks, and reminders pages here when running locally.
