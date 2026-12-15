# One Point Plus & Portfolio

This repository contains a Next.js project, a standalone contact page (`contact.html`), and a feature-rich portfolio page (`portfolio.html`).

## Portfolio Page (`portfolio.html`)

A modern one-page portfolio showcasing projects and an interactive contact form with robust client-side validation:
- **Required Fields Checking:** Validates that Name, Email, Subject, and Message are all provided.
- **Email Format Validation:** Ensures the email address matches a valid email pattern (`user@domain.com`).
- **Length Validation:** Ensures the message contains at least 10 characters.
- **Inline Error & Success Messages:** Displays clear error states and messages under invalid inputs, and a success confirmation banner upon successful submission.

### How to View
Open `portfolio.html` or `contact.html` directly in any web browser, or serve them using a local static server.

---

## Contact Page (`contact.html`)

A simple, responsive HTML contact page featuring:
- A navigation header
- A contact form (Name, Email, Subject, Message)
- Modern CSS styling

---

## Next.js Project

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

### Getting Started

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
