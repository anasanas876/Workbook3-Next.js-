# Workspace Chat

A team app where users can create **workspaces**, workspaces have **rooms**, and every room has **messages** and **shared notes feature**.Users can create and Edit Notes. Notes updates(Creation,Editing) are broadcasted in Real time over a websocket.

---

## Features

- Signup (username,password,role and Company). Multi-Tenant Architecture.
- Log in 
- Dashboard page listing Workspaces and a feature to create new workspace.
- Rooms Page.
- Rooms Providing Messages and Shared Notes Feature.
- Write and edit **notes** in a room. When one person changes a note, everyone else in that room sees it at once, with no page refresh.
- See the project list of your company (managers and employees).
Roles:
There are three roles: `admin`, `manager` and `employee`.

---

## Built with

| Part | Tool |
|------|------|
| Frontend | Next.js (App Router) and plain CSS (CSS Modules) |
| Backend | Django and Django REST Framework |
| Login | JWT tokens (`djangorestframework-simplejwt`) |
| Live updates | Django Channels, WebSockets and Daphne |
| Message passing between users | **Redis** (`channels_redis`) |
| Database | SQLite for development |

---

## Communication Protocols:

The app uses **two ways** of talking to the backend. Each one is used where according to requirements.

| Way | Used for | Live for other users? |
|-----|----------|-----------------------|
| **HTTP** (normal requests) | Login, workspaces, rooms, loading messages, **sending messages** | Not Broadcasted in Real Time. Requires page Refresh. |
| **WebSocket** (always-open connection) | **Notes**: create and edit | **Broadcasted in Real Time**, instantly |

### HTTP endpoints


All endpoints except login need this header:

```
Authorization: Bearer <access token>
```

### WebSocket endpoint

```
ws://127.0.0.1:8000/ws/rooms/<room_id>/notes/?token=<access token>
```

---

## WebSocket architecture 
The project uses Django Channels and WebSockets to provide real-time communication between users in a chatroom. Unlike normal HTTP requests, where the client sends a request and waits for a response, WebSockets establish a continuous connection between the frontend and backend. This allows messages and updates to be delivered instantly without refreshing the page.
How It Works
1. WebSocket Connection: When a user opens a chatroom, the Next.js frontend establishes a WebSocket connection with the Django backend.

2. Room-Based Communication: Each chatroom has its own unique WebSocket group (e.g., chat_1, chat_2). Users entering the same chatroom are connected to the same group.

3. Sending Messages: When a user sends a message, the frontend sends it through the WebSocket connection to the Django backend.

4. Message Broadcasting: Django Channels receives the message and broadcasts it to all users connected to that particular chatroom group.

5. Real-Time Updates: All connected users receive the new message instantly without refreshing the page.

6. Real-Time Notes Updates: The same architecture is used for notes. When a user creates or updates a note, Django Channels broadcasts the update to other users in the same chatroom.





# Channel Layer
### Redis is used as a channel layer in this Project.


## Setting up on your computer

**Python 3.11+**, **Node.js 18+**, and **Redis**.

### 1. Start Redis

```bash
# Linux / macOS / WSL
redis-server

# Or with Docker (any system)
docker run -p 6379:6379 redis
```

Check that it works:

```bash
redis-cli ping      # should answer: PONG
```

> Redis must be running **before** starting the backend. If it is not, WebSocket connections fail.

### 2. Backend (Django)

Clone the GitHub repo for backend and run following commands 
```bash
git clone https://github.com/anasanas876/Workbook2-Module2.git

cd backend

python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```


Channel layer setting (`settings.py`):

```python
ASGI_APPLICATION = "config.asgi.application"

CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {"hosts": [os.environ.get("REDIS_URL", "redis://127.0.0.1:6379")]},
    }
}
```

### 3. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

| Variable | Where | Example |
|----------|-------|---------|
| `NEXT_PUBLIC_API_URL` | Frontend | `http://127.0.0.1:8000` |
| `REDIS_URL` | Backend | `redis://127.0.0.1:6379` |
| `SECRET_KEY` | Backend | a long random string |
| `DEBUG` | Backend | `True` while developing, `False` in production |

---
Deploying The Project in Production:

1. Create a Redis instance and copy its URL (`redis://...` or `rediss://...`).
2. Put it in the backend's `REDIS_URL` environment variable.
3. Keep Redis in the **same region** as the backend for speed.

### Backend

- Use a host that supports WebSockets (Render, Railway, Fly.io or a VPS).
- Start command: `daphne -b 0.0.0.0 -p $PORT config.asgi:application`
- Run `python manage.py migrate` 
- Serve static files with WhiteNoise.

### Frontend

- Deploy on Vercel and set `NEXT_PUBLIC_API_URL` to your backend address.

