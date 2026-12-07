<div align="center">

<img width="100%" src="screenshots/banner.svg" alt="RenewDesk Banner"/>

<br/>

<a href="https://renew-desk.vercel.app/">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=10B981&center=true&vCenter=true&width=560&lines=Track+Client+Renewals+in+Real+Time+%F0%9F%94%94;Send+WhatsApp+Reminders+in+1+Tap+%F0%9F%92%AC;Built+for+Gyms%2C+PGs%2C+Coaching+%26+Clubs+%F0%9F%8F%A2;Never+Miss+a+Renewal+Again+%E2%9C%85" alt="Typing SVG"/>
</a>

<br/><br/>

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-renew--desk.vercel.app-10b981?style=for-the-badge&labelColor=0d1117)](https://renew-desk.vercel.app/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=61DAFB&labelColor=0d1117)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&labelColor=0d1117)](https://vitejs.dev/)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-white?style=for-the-badge&logo=vercel&logoColor=white&labelColor=0d1117)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-eab308?style=for-the-badge&labelColor=0d1117)](LICENSE)

<br/>

> 🔗 **[https://renew-desk.vercel.app/](https://renew-desk.vercel.app/)**

</div>

---

## 📸 Preview

<!-- Replace the images below with your own screenshots -->

<table>
  <tr>
    <td align="center">
      <img src="screenshots/home.png" width="200" alt="Dashboard"/>
      <br/><b>Dashboard</b>
    </td>
    <td align="center">
      <img src="screenshots/clients.png" width="200" alt="Clients"/>
      <br/><b>Clients</b>
    </td>
    <td align="center">
      <img src="screenshots/alerts.png" width="200" alt="Alerts"/>
      <br/><b>Alerts</b>
    </td>
    <td align="center">
      <img src="screenshots/settings.png" width="200" alt="Settings"/>
      <br/><b>Settings</b>
    </td>
  </tr>
</table>

---

## ✨ Features

- 🏢 **Multi-business support** — Gym, PG/Hostel, Coaching, Sports Club
- 👥 **Client management** — Add, edit, delete with smart business-specific fields
- 🔔 **Expiry alerts** — Auto-flags clients expiring within 7 days or already expired
- 💬 **WhatsApp reminders** — One-tap pre-filled messages with optional personal notes
- 🎉 **Welcome messages** — Auto-send a welcome summary when a new client is added
- 📌 **Custom fields** — Add any extra fields (text / number) to your client form
- 🖼️ **Business logo** — Upload or change your business logo from Settings
- ⚙️ **Settings panel** — Manage course lists (coaching), sport lists (club), and your business logo
- 🔐 **Email login and password recovery** — Firebase Authentication sends secure password-reset emails; existing PIN owners can migrate to email login
- 🔑 **Google sign-in** — Sign in with Google as an alternative

---

## 🏢 Business Types

| Business | Extra Fields |
|---|---|
| 🏋️ Gym / Fitness | Weight (kg) |
| 🏠 PG / Hostel | Room No · Advance · Maintenance · Parking · Water Bill |
| 📚 Coaching / Tuition | Course — from your managed course list |
| 🎾 Sports Club | Sport — from your managed sports list |
| 🏢 Other | Custom fields only |

> All types support **unlimited custom fields** via the ⚙️ Settings tab.

---

## ⚡ Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/renewdesk.git
cd renewdesk

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Configure email authentication

Email login, account creation, and password reset require a Firebase project:

1. Create a Firebase project and add a Web app.
2. In **Authentication → Sign-in method**, enable **Email/Password**.
3. In **Authentication → Settings → Authorized domains**, add `localhost` and your deployed domain.
4. Copy the web app's API key, auth domain, project ID, and app ID into `.env` using `.env.example` as a template.
5. Add the same `VITE_FIREBASE_*` values to your Vercel project environment variables and redeploy.

Firebase sends the password-reset email using the project's email template.

Client and settings data remain stored in that browser's local storage; Firebase is used for authentication and password reset.

| Command | Description |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

---

## ☁️ Deploy to Vercel

```bash
# Push to GitHub first
git init
git add .
git commit -m "feat: RenewDesk v1.0"
git remote add origin https://github.com/YOUR_USERNAME/renewdesk.git
git branch -M main
git push -u origin main
```

Then go to [vercel.com](https://vercel.com) → **Add New Project** → select your repo → click **Deploy**. Done in 60 seconds. ✅

Every `git push` auto-redeploys. 🚀

---

## 🛠 Tech Stack

```
React 18 · Vite 6 · lucide-react · WhatsApp deep links · Vercel
```


<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:059669,50:10b981,100:0d1117&height=110&section=footer&animation=fadeIn"/>

⭐ **Star this repo if it helped you!**

[![Star](https://img.shields.io/badge/⭐_Star_on_GitHub-0d1117?style=for-the-badge&logo=github&logoColor=white)](https://github.com/YOUR_USERNAME/renewdesk)
[![Live Demo](https://img.shields.io/badge/🚀_Try_RenewDesk-renew--desk.vercel.app-10b981?style=for-the-badge&labelColor=0d1117)](https://renew-desk.vercel.app/)

</div>
