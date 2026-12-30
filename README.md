# Team Availability Tracker

A small Flask and SQLite dashboard for seeing and changing which team members are available.

## Features
- 8 sample members with avatars, saved in SQLite
- Total, available and unavailable counts
- Switches that move only after the server confirms the save
- Error messages for network, server and database problems
- Layout for desktop (4 columns), tablet (2) and phone (1)

## Technologies
Python, Flask, SQLite, HTML, CSS, vanilla JavaScript (Fetch API)

## Folder structure
```
team-availability-tracker/
├── app.py            Flask routes and error handling
├── database.py       SQLite functions
├── schema.sql        Table and sample members
├── requirements.txt  Python packages
├── README.md         This guide
├── .gitignore        Files Git should skip
├── templates/index.html      Page structure
├── static/css/style.css      Design and responsive rules
├── static/js/script.js       Loads members and saves changes
├── static/images/            Banner art, background, 8 avatars
└── screenshots/              desktop.png and mobile.png
```

## Install and run (Windows Git Bash)
Unzip the project, open Git Bash inside the `team-availability-tracker` folder, then run:
```bash
python -m venv .venv
source .venv/Scripts/activate
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000. Press Ctrl+C to stop.

To create the files by hand instead, use `mkdir -p templates static/css static/js static/images/avatars screenshots`, then paste each file into an editor. Copy the image files from the download.

`team.db` is created on the first run. Delete it only if you want to reset the sample data.

## API
| Request | Body | Success | Errors |
|---|---|---|---|
| `GET /members` | none | 200, list of `{id, name, role, available}` | 500 |
| `PATCH /members/<id>` | `{"available": true}` or `false` | 200, updated member | 400 bad value, 404 unknown ID, 500 database |

## Test it by hand
1. Check that 8 cards show and the counts read 8, 5, 3 on the first run.
2. Click a switch. The card colour, text and counts should change.
3. Refresh, then stop and restart Flask. The change should remain.
4. See the saved values: `python -c "import database; print(database.get_members())"`
5. Stop Flask and click a switch. An error appears and nothing else changes.
6. Restart Flask. In browser DevTools choose Network, then Slow 3G, and click one switch quickly several times. Only one PATCH should be sent.
7. Test the API errors:
```bash
curl -i http://127.0.0.1:5000/members
curl -i -X PATCH http://127.0.0.1:5000/members/999 -H "Content-Type: application/json" -d '{"available":true}'
curl -i -X PATCH http://127.0.0.1:5000/members/1 -H "Content-Type: application/json" -d '{"available":"yes"}'
```

## Screenshots
![Desktop](screenshots/desktop.png)

<img src="screenshots/mobile.png" alt="Mobile" width="320">

To retake them, press F12, then Ctrl+Shift+M for device mode. Set the width to 1280 (desktop) or 390 (phone), open the DevTools menu and choose "Capture full size screenshot". Save over the files in `screenshots/`.

## Upload to GitHub
Create an empty **public** repository on github.com, then run:
```bash
git init
git add .
git status        # team.db and .venv must not be listed
git commit -m "Add Team Availability Tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/team-availability-tracker.git
git push -u origin main
```
