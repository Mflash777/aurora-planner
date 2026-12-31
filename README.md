# Aurora Planner 2027

## Start it

From the folder above this one:

```powershell
python -m http.server 8798 --directory health-planner
```

Then open http://localhost:8798

## Connect Google Calendar (one time, about 10 minutes)

1. Go to https://console.cloud.google.com and create a project.
2. APIs & Services → Library → **Google Calendar API** → Enable.
3. APIs & Services → OAuth consent screen: choose **External**, fill in the app name and your email, and add yourself under **Test users**.
4. Credentials → Create credentials → **OAuth client ID** → **Web application**. Under *Authorized JavaScript origins* add `http://localhost:8798`.
5. Copy the client ID into the planner: Settings → Google client ID → Save.
6. Open **Week** → **Connect Google Calendar**.

You sign in again after reloading the page: the sign-in is not saved.

## Your data

Tasks, water, habits and journal are saved in this browser only. Clearing browser data erases them.
