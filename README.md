# AI Study Buddy

A lightweight, minimal AI Study Buddy application built with **Next.js (App Router)**, **React**, and the **OpenAI API**.
It uses pure Vanilla CSS to provide a clean, modern, responsive glassmorphic aesthetic without relying on massive framework dependencies.

## Features
- **Ask Tutor:** Get explanations and tutoring on any topic.
- **Summarize Notes:** Condense long paragraphs into clear, concise bullet points.
- **Generate Quiz:** Create 5 multiple-choice/short-answer questions from notes, alongside an answer key.
- **Create Study Plan:** Input your topic and exam date, and get a realistic schedule.

## Prerequisites
- Node.js installed (v18+)
- An OpenAI API Key

## Setup & Run Locally

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Add Environment Variables**
   Open the `.env.local` file and replace the placeholder text with your actual key:
   ```env
   OPENAI_API_KEY=sk-your-super-secret-key-here
   ```

3. **Start the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser. Have fun!

## Deployment (Vercel)

The easiest way to deploy this Next.js app is using [Vercel](https://vercel.com/new).

1. Push your code to a GitHub repository.
2. Go to Vercel, "Add New Project", and import your repository.
3. In the Vercel dashboard, under **Environment Variables**, add `OPENAI_API_KEY` and set its value.
4. Click **Deploy**. Vercel will build and host your app live instantly.

## Tech Stack
- Frontend: Next.js 15, React, Vanilla CSS
- Backend: Next.js API Routes (`/api/chat`)
- Database: None (stateless)
- AI: `openai` Node.js SDK
