# Wordnote - Minimalist Vocabulary App

Wordnote is a beautiful, minimalist flashcard web application built with React, Vite, and TailwindCSS. It utilizes the SM-2 spaced repetition algorithm (inspired by Anki) to help you memorize words efficiently. The application stores everything locally in your browser's `localStorage` and provides a clean, Apple-inspired interface with responsive design and seamless dark/light mode toggle.

## Requirements
* Node.js (v16.14 or later recommended)
* npm or yarn

## How to Install

1. Clone or download this repository.
2. Open a terminal and navigate to the project directory matching `package.json`.
3. Install dependencies by running:
   ```bash
   npm install
   ```

## How to Develop

To start the local development server:
```bash
npm run dev
```

Your app will be accessible at `http://localhost:5173`. 
Changes you make in the `src` directory will be instantly hot-reloaded.

## How to Use the Study Mode

1. Navigate to "Add Word" to write english words, get auto-translations, and enter an optional example sentence.
2. The Dashboard will tell you how many cards are due for review.
3. Click "Study" in the Sidebar or "Start Studying" on your dashboard.
4. You will see a flashcard with an English word. Try guessing its meaning.
5. Click anywhere on the card to flip it and reveal the translation and example.
6. Rate how well you remembered it by pressing: **Again** (Forgot), **Hard** (Almost forgot), **Good** (Remembered), **Easy** (Too easy). The app schedules your next review specifically customized around your learning speed using spaced repetition.

## How to Add Words & Auto Translation

Go to "Add Word" from the menu. Fill in the "Word" field.
If you click outside the field or hit process, the app will try contacting Google Translate API directly to fill the translation automatically.
If translation fails (e.g., API quota reached), an alert prompts you. You can then quickly type it manually.

## How to Deploy to Netlify

This project is fully ready for Netlify deployment!
With the included `netlify.toml` file, it has pre-configured build commands (`npm run build`) and knows where your exported assets will be (`dist`).

1. Create a GitHub repository and push your code there.
2. Log into [Netlify](https://www.netlify.com/).
3. Click **"Add new site"** -> **"Import an existing project"**.
4. Authorize via GitHub, then select your repository.
5. Netlify will automatically detect the settings stored in `netlify.toml`.
6. Click **Deploy site**.
7. Enjoy your live React application!
