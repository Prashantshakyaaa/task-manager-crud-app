# Task Manager - Flask + React

A full-stack task management application with comment functionality.

## Features

### Backend (Flask)
- ✅ Complete CRUD APIs for Tasks
- ✅ Complete CRUD APIs for Comments  
- ✅ Automated tests (12 tests passing)
- ✅ SQLite database with proper relationships
- ✅ Error handling and validation

### Frontend (React)
- ✅ Add, edit, delete tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Add, edit, delete comments for tasks
- ✅ Responsive UI with clean styling

## API Endpoints

### Tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/<id>` - Get specific task
- `PUT /api/tasks/<id>` - Update task
- `DELETE /api/tasks/<id>` - Delete task

### Comments
- `POST /api/comments` - Add comment
- `GET /api/comments/<task_id>` - Get comments for task
- `PUT /api/comments/<id>` - Edit comment
- `DELETE /api/comments/<id>` - Delete comment

## Running the Application

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Tests
```bash
cd backend
python -m pytest test_app.py -v
```

## Assumptions Made
1. Comments belong to tasks (foreign key relationship)
2. Deleting a task deletes all its comments (cascade)
3. SQLite database for development
4. Content and task_id required for comments
5. Basic validation on required fields