# Glorious Church Website

A complete website and CMS system for Glorious Church with FastAPI backend and admin dashboard.

## Features

- **Frontend**: Bootstrap 5 responsive website
- **Backend**: FastAPI REST API with SQLite database
- **Admin Dashboard**: Full CRUD interface for managing content
- **Content Management**: Blog posts, branches, departments, events, gallery, and contact messages

## Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Open the HTML files in a web browser or use a local server
2. Update the API_BASE_URL in `js/api.js` if needed

## Admin Access

- Default username: `admin`
- Default password: `admin123`

**Important**: Change the default password in `backend/config.py` for production use.

## Project Structure

```
.
├── backend/
│   ├── main.py           # FastAPI application
│   ├── database.py       # Database configuration
│   ├── models.py         # SQLAlchemy models
│   ├── schemas.py        # Pydantic schemas
│   ├── auth.py           # Authentication logic
│   ├── config.py         # Configuration settings
│   └── requirements.txt  # Python dependencies
├── admin/
│   ├── index.html        # Admin dashboard
│   ├── login.html        # Admin login page
│   └── admin.js          # Admin JavaScript
├── js/
│   ├── api.js            # API client library
│   ├── blog.js           # Blog page integration
│   ├── branches.js       # Branches page integration
│   ├── contact.js        # Contact form integration
│   ├── events.js         # Events integration
│   └── gallery.js        # Gallery integration
├── css/
│   └── style.css         # Custom styles
└── *.html                # Frontend pages
```

## API Endpoints

### Public Endpoints
- `GET /api/branches` - Get all branches
- `GET /api/departments` - Get all departments
- `GET /api/blog` - Get all blog posts
- `GET /api/blog/{id}` - Get single blog post
- `GET /api/events` - Get all events
- `GET /api/gallery` - Get gallery images
- `POST /api/contact` - Submit contact message

### Admin Endpoints (Requires Authentication)
- `POST /api/auth/login` - Admin login
- `POST /api/branches` - Create branch
- `PUT /api/branches/{id}` - Update branch
- `DELETE /api/branches/{id}` - Delete branch
- Similar CRUD for departments, blog, events, gallery
- `GET /api/contact` - Get contact messages
- `DELETE /api/contact/{id}` - Delete contact message

## Notes

- The database file `glorious_church.db` will be created automatically on first run
- Uploaded images are stored in the `uploads/` directory
- CORS is enabled for all origins (configure in production)
