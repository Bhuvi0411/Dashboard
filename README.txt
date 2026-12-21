STUDYSPACE — STAGE 1

WHAT'S INCLUDED
- Responsive dashboard layout for laptop and phone
- Sidebar navigation
- Course cards and progress indicators
- Add and delete courses
- Add tasks, assign a course, due date and priority
- Mark tasks complete/incomplete
- Basic study statistics and 7-day activity chart
- Light/dark theme toggle
- Local browser storage
- JSON export and restore
- Basic PWA manifest and offline app shell

RUN IT (EASIEST METHOD)
1. Extract the StudySpace folder.
2. Open the folder in Visual Studio Code.
3. Install the "Live Server" extension if you don't already have it.
4. Right-click index.html and choose "Open with Live Server".
5. The app should open in your browser.

ALTERNATIVE
If Python is installed, open a terminal in this folder and run:
  python -m http.server 8000
Then visit:
  http://localhost:8000

IMPORTANT ABOUT LOCAL DATA
- StudySpace stores StudySpace data in this browser's localStorage.
- Data is separate on each device and browser.
- Clearing browser data may erase your StudySpace records.
- Use Settings & backup > Export backup regularly.
- To move data to another device, open StudySpace there and use Restore backup.
- Do not share your backup file; it may contain personal study information.

NOTES
- The app uses Google Fonts from the internet for typography; system fonts are used if unavailable.
- PWA installation and offline caching require serving the app over localhost or HTTPS.
- Earlier stages left notes/PDF library, reminders and AI assistant for later stages.


STAGE 3 TIMER
- Stopwatch with start, pause, resume, reset and save session.
- Pomodoro mode: 25-minute focus and 5-minute break cycles.
- Saved focus sessions update dashboard totals, analytics and weekly charts.
- Sessions are stored locally and included in JSON backups.
- Each session can be associated with one of your courses.


STAGE 4 — YEARLY STUDY CALENDAR
- Open Progress > My Year in Studies.
- Each saved study session appears on its date in the year calendar.
- Select a date to see study minutes, saved sessions, and completed tasks.
- Use the arrows to view earlier years; future years are disabled.
- The calendar uses this device's local StudySpace data. Export backups regularly.


STAGE 5 - EXAM COUNTDOWN
- Open Exam countdown to add, edit or delete exams (name, course, date, optional time).
- Exams within 7 days are highlighted; past exams are listed separately.
- The dashboard shows the number of upcoming exams and the next one.
- Exams are included in JSON backups.

STAGE 6 - NOTES AND FILES
- Write, search, edit and delete notes, each linked to a course.
- Upload PDFs and other study files (25 MB each).
- Notes are included in JSON backups. Uploaded files are NOT.

UPDATE - Exam syllabus notes, task filters, planner statistics,
weekly and monthly graphs, time by course, streak and consistency.

STAGE 8 - Weekly goal, study days, 7-day schedule, automatic task
scheduling and splitting tasks into steps. Notes can now have a topic.

STAGE 9 - Daily study, exam and task reminders with custom times
(Settings & backup). They work only while StudySpace is open.

STAGE 11 - Revision: topic schedule, flashcards, practice test scores
and "Needs revision" flags. (The AI assistant was skipped.)

STAGE 12 - Name, colours, dashboard layouts, focus and break lengths,
and improvements for phones (Settings & backup).

STAGE 13 - Backups now include uploaded files, are checked before
restoring, and can be undone using restore points. CSV study report.

STUDYSPACE 1.0 - PUBLISHING
Upload these files to a static HTTPS host such as GitHub Pages or Netlify.
After changing any file, change the cache name in sw.js so devices update.
