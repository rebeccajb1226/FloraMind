# 🚀 How to Upload FloraMind to GitHub
## A Complete Step-by-Step Guide for Beginners

---

## STEP 1 — Create a GitHub Account (if you don't have one)
1. Go to https://github.com
2. Click "Sign up"
3. Use your email, create a username and password
4. Verify your email

---

## STEP 2 — Create a New Repository
1. After logging in, click the **"+"** icon in the top right
2. Click **"New repository"**
3. Fill in:
   - **Repository name:** `floramind`
   - **Description:** `🌸 Adaptive wellness calendar and voice health companion for women`
   - **Visibility:** ✅ Select **Public** (required for the hackathon)
   - **Add README:** ❌ Do NOT check this (we already have one)
4. Click **"Create repository"**

---

## STEP 3 — Install Git on Your Computer
- **Windows:** Download from https://git-scm.com/download/win and install
- **Mac:** Open Terminal and type: `git --version` (it will prompt you to install)
- **Linux:** `sudo apt install git`

---

## STEP 4 — Upload the FloraMind Folder

Open **Terminal** (Mac/Linux) or **Git Bash** (Windows) and run these commands ONE BY ONE:

```bash
# 1. Go into the floramind folder (change the path to where you saved it)
cd path/to/floramind

# 2. Initialize git
git init

# 3. Add all files
git add .

# 4. Make your first commit
git commit -m "Initial commit: FloraMind — HackHerThon 2026"

# 5. Connect to your GitHub repo (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/floramind.git

# 6. Set branch name
git branch -M main

# 7. Push (upload) everything
git push -u origin main
```

When prompted, enter your GitHub username and password (or personal access token).

---

## STEP 5 — Verify Your Repo
1. Go to `https://github.com/YOUR_USERNAME/floramind`
2. You should see all your files including:
   - ✅ README.md (with the FloraMind description)
   - ✅ LICENSE (MIT)
   - ✅ CONTRIBUTING.md
   - ✅ frontend/ folder
   - ✅ backend/ folder
   - ✅ docs/ folder

---

## STEP 6 — Add Topics to Your Repo (makes it look professional)
1. On your repo page, click the ⚙️ gear icon next to "About"
2. Add these topics: `women-health`, `foss`, `open-source`, `react`, `fastapi`, `ai`, `menstrual-health`, `voice-ai`, `hackherthon`
3. Click "Save changes"

---

## STEP 7 — Submit the Repo Link
Your submission link will be:
```
https://github.com/YOUR_USERNAME/floramind
```

That's the link you paste into your hackathon submission form! ✅

---

## TROUBLESHOOTING

**"Permission denied" when pushing?**
- Go to GitHub → Settings → Developer Settings → Personal Access Tokens → Generate new token
- Use that token as your password when Git asks

**"Repository not found"?**
- Double-check the URL in step 4. It must match your exact GitHub username.

**Files not showing up?**
- Make sure you ran `git add .` before `git commit`

---

## YOU'RE DONE! 🎉
Your open source project is live on GitHub. Share the link proudly in your submission.
