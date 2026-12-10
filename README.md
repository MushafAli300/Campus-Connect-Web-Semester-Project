# CampusConnect – React Front End

Student-only university platform (Students + Admin). Front end only – data is stored in the browser (localStorage) until the backend is connected.

## Run
```bash
npm install
npm run dev        # development: http://localhost:5173
npm run build      # production build in /dist
```

## Demo logins
| Role    | Email                    | Password   |
|---------|--------------------------|------------|
| Student | mushaf@student.pk        | student123 |
| Admin   | admin@campusconnect.pk   | admin123   |

New students can register on the login page. The dashboard greeting ("Hello, <first name>") and profile use the logged-in student's name.

## Folder guide
```
src/
  App.jsx                 routes + role guards (student / admin)
  context/AppContext.jsx  mock database + login/register/logout  ← replace with API calls later
  data/seed.js            demo data      data/constants.js  dropdown lists
  services/aiService.js   mock AI (summary, quiz, chat, plan, flashcards) ← replace with real AI later
  services/helpers.js     download + rating helpers
  components/             Layout (sidebar/topbar), Modal, FormModal, ui helpers
  pages/                  one file per page (Dashboard, Library = Notes & Past Papers, Teachers, LostFound, Forum, ...)
  styles/style.css        your original styles      styles/extra.css  styles for the new pages
```

## Features
- Student + Admin login, registration, forgot password, role-protected routes
- Dashboard with live counts, announcements, notes, events, AI shortcuts
- Notes & Resources and Past Papers: upload, download, search/filter, bookmark, helpful, share, report, delete
- Teacher directory + reviews (ratings, report, one review per teacher)
- Lost & Found with photo upload, contact, resolve, possible-match notifications
- Discussion Forum: ask, answer, upvote, mark helpful
- Study Groups: create, join/leave, group wall
- Marketplace (buy/sell) with picture, price, description, contact, mark sold
- Announcements, Events (register), Scholarships & Opportunities
- AI Study Assistant (demo): chat, summarizer, quiz generate/take/download/upload, study plan, flashcards
- Notifications (bell + page), Profile (edit, photo, my content), Settings (password, preferences, blocked users, delete account)
- Admin panel: students, resources, teachers & reviews, marketplace, lost & found, forum, announcements, events, opportunities, reports

## Notes for the backend phase
- Uploaded files/images are stored as data URLs in localStorage (2 MB file limit). Replace with real file upload.
- Passwords are plain text in the demo store. Hash them on the server.
- Each `add / patch / remove` call in AppContext maps to a REST endpoint.
