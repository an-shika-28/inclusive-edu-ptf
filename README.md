# AI-Driven Inclusive Education Platform

An accessible web platform designed around different learning needs. Students and teachers can upload learning materials (PDFs, text documents, images, audio, video) and explore them through dedicated accessibility modes: **Visual Mode**, **Hearing Mode**, and **Learning Support Mode**.


---

## 🚀 Running the Project Locally

### Start the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment, install `requirements.txt`, and copy
`.env.example` to `.env`. Set `SECRET_KEY` to a unique random value, for example
the output of `python -c "import secrets; print(secrets.token_hex(32))"`.
Keep `SESSION_COOKIE_SECURE=false` only for local HTTP development; set it to
`true` when the backend is served over HTTPS. `FRONTEND_ORIGINS` must contain
the exact origins used by the frontend.

```bash
python app.py
```

The backend listens on port `5000` by default. If that port is already in use,
set `PORT` in `backend/.env` and set `VITE_API_URL` in the project-root `.env`
to the matching backend URL (for example, `http://localhost:5001`). Restart
both servers after changing these values.

Teacher accounts are created by an administrator from the `backend` directory:

```bash
flask --app app create-teacher
```

Public registration creates Student accounts only. The first Student account
registered after this update takes ownership of materials still assigned to the
legacy `student01` account. The first Teacher account provisioned with the CLI
also takes ownership of legacy materials assigned to `teacher01`.

### Start the frontend

```bash
cd ..
npm install

npm run dev

npm run build
```

---

## 🧪 Testing the User Flow

1. Open `http://localhost:3000/`.
2. Inspect the Landing Page:
   - Check navigation links ("How it works" and "Accessibility modes" smooth-scroll to their sections).
   - Try the interactive Hero preview toolbar (switch between Visual, Hearing, and Support modes; adjust text size).
   - In the **Start with your learning role** section, click **"Continue as Teacher"** &rarr; verify `/login` opens for teacher sign-in.
   - Return to `/` and click **"Continue as Student"** &rarr; verify `/login` opens for student sign-in or registration.
3. On `/login`, register a Student account with a valid email address and a password of at least 8 characters. Duplicate email registrations are rejected.
4. Log out, then sign in using that email and password. Empty credentials and invalid credentials are rejected. Student and Teacher dashboards require a valid session; Teacher accounts are provisioned with the CLI command above.
5. On `/teacher` and `/student`:
   - Inspect materials, search filter, and file upload zone.
