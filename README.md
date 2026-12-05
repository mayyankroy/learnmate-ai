# LearnMate AI — The AI Learning Companion

A responsive learning companion built around the loop **Explain → Practice → Diagnose → Adapt**.

## Features
- Personal dashboard with learner preferences and sample metrics clearly identified as illustrative.
- Tutor chat with subject/level context, conversation history persisted in browser storage, server-side Gemini integration, and an explicitly labelled local demo fallback.
- Five-question topic quizzes with scoring, explanations for every answer, saved attempts, and tailored revision guidance.
- Learning roadmap with progress saved locally.
- Personal notes editor with `.txt` / `.md` import and local persistence.
- Progress view with saved quiz history and clearly disclosed illustrative metrics.
- Responsive layout and keyboard-friendly controls.

## Run locally
Requirements: Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API server runs on port 8080 and Vite proxies `/api` to it. Without an API key the tutor is honestly labelled Demo mode.

## Enable live AI
Create a Gemini API key in Google AI Studio, then set it only on the server (never in frontend code):

```bash
export GEMINI_API_KEY="YOUR_KEY"
npm run dev
```

The server calls Gemini 3.8 Flash through the Google Generative Language REST API. If the key is missing, the API returns a transparent demo-mode learning scaffold instead of claiming a live AI response.

## Build and run production mode
```bash
npm run build
npm start
```
The production Express server serves the built React app and `/api/tutor` from the same origin.

## Deploy to Google Cloud Run
Requirements: a Google Cloud project with billing enabled and `gcloud` authenticated (`gcloud auth login`). From the project directory:

```bash
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
```

Create the Gemini key secret once. The key is read silently so it is not typed into the source code:

```bash
read -s -p "Gemini API key: " GEMINI_API_KEY; echo
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create learnmate-gemini-key --data-file=-
unset GEMINI_API_KEY
```

Grant the Cloud Run default compute service account access to the secret:

```bash
PROJECT_ID=$(gcloud config get-value project)
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" --role="roles/secretmanager.secretAccessor"
```

Deploy from source. Cloud Run will build the included Dockerfile and print the service URL:

```bash
gcloud run deploy learnmate-ai --source . --region asia-south1 --allow-unauthenticated --set-secrets GEMINI_API_KEY=learnmate-gemini-key:latest
```

If the secret already exists, add a new version with `gcloud secrets versions add learnmate-gemini-key --data-file=-`. Keep API keys out of GitHub and never commit `.env` files. Cloud Run source deployment uses Cloud Build and requires the relevant deploy permissions. See [Google's Cloud Run source deployment guide](https://docs.cloud.google.com/run/docs/deploying-source-code) and [Cloud Run secrets guide](https://docs.cloud.google.com/run/docs/configuring/services/secrets).

## Architecture
- `src/App.jsx`: React app, navigation, dashboard, tutor, quiz, learning path, notes, progress.
- `src/styles.css`: responsive visual system and layouts.
- `server.js`: Express API, request validation, server-only Gemini API call, static production hosting.
- `Dockerfile`: Cloud Run container build.
- Browser `localStorage`: preferences, chat, lesson completion, quiz history, and notes.

## Verification
```bash
npm test
npm run build
```
The included Node test suite covers quiz scoring and next-step recommendations.

## Honest limitations
- Initial dashboard metrics and some learning-path content are sample/demo seed data, not measured student outcomes.
- Browser-local data is not synced between devices and is not an authenticated account database.
- Tutor responses are live only when `GEMINI_API_KEY` is configured on the server. The UI marks each answer LIVE AI or DEMO.
- Notes support pasted text plus `.txt` and `.md` imports. PDF parsing, voice tutoring, account authentication and cloud sync are not included in this time-boxed MVP.
