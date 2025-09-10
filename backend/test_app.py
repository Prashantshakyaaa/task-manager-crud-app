import pytest
import json
from app import app, db, Task, Comment

@pytest.fixture
def client():
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.drop_all()

class TestTaskAPI:
    def test_create_task(self, client):
        response = client.post('/api/tasks', 
                             json={'title': 'Test Task', 'description': 'Test Description'})
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Test Task'
        assert data['description'] == 'Test Description'
        assert data['completed'] == False

    def test_create_task_missing_title(self, client):
        response = client.post('/api/tasks', json={'description': 'Test'})
        assert response.status_code == 400

    def test_get_tasks(self, client):
        client.post('/api/tasks', json={'title': 'Task 1'})
        client.post('/api/tasks', json={'title': 'Task 2'})
        
        response = client.get('/api/tasks')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2

    def test_get_task(self, client):
        response = client.post('/api/tasks', json={'title': 'Test Task'})
        task_id = json.loads(response.data)['id']
        
        response = client.get(f'/api/tasks/{task_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Test Task'

    def test_update_task(self, client):
        response = client.post('/api/tasks', json={'title': 'Original'})
        task_id = json.loads(response.data)['id']
        
        response = client.put(f'/api/tasks/{task_id}', 
                            json={'title': 'Updated', 'completed': True})
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated'
        assert data['completed'] == True

    def test_delete_task(self, client):
        response = client.post('/api/tasks', json={'title': 'To Delete'})
        task_id = json.loads(response.data)['id']
        
        response = client.delete(f'/api/tasks/{task_id}')
        assert response.status_code == 200
        
        response = client.get(f'/api/tasks/{task_id}')
        assert response.status_code == 404

class TestCommentAPI:
    def test_add_comment(self, client):
        # Create task first
        task_response = client.post('/api/tasks', json={'title': 'Test Task'})
        task_id = json.loads(task_response.data)['id']
        
        response = client.post('/api/comments', 
                             json={'content': 'Test Comment', 'task_id': task_id})
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['content'] == 'Test Comment'
        assert data['task_id'] == task_id

    def test_add_comment_missing_content(self, client):
        response = client.post('/api/comments', json={'task_id': 1})
        assert response.status_code == 400

    def test_add_comment_invalid_task(self, client):
        response = client.post('/api/comments', 
                             json={'content': 'Test', 'task_id': 999})
        assert response.status_code == 404

    def test_get_comments(self, client):
        # Create task and comments
        task_response = client.post('/api/tasks', json={'title': 'Test Task'})
        task_id = json.loads(task_response.data)['id']
        
        client.post('/api/comments', json={'content': 'Comment 1', 'task_id': task_id})
        client.post('/api/comments', json={'content': 'Comment 2', 'task_id': task_id})
        
        response = client.get(f'/api/comments/{task_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2

    def test_edit_comment(self, client):
        # Create task and comment
        task_response = client.post('/api/tasks', json={'title': 'Test Task'})
        task_id = json.loads(task_response.data)['id']
        
        comment_response = client.post('/api/comments', 
                                     json={'content': 'Original', 'task_id': task_id})
        comment_id = json.loads(comment_response.data)['id']
        
        response = client.put(f'/api/comments/{comment_id}', 
                            json={'content': 'Updated'})
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['content'] == 'Updated'

    def test_delete_comment(self, client):
        # Create task and comment
        task_response = client.post('/api/tasks', json={'title': 'Test Task'})
        task_id = json.loads(task_response.data)['id']
        
        comment_response = client.post('/api/comments', 
                                     json={'content': 'To Delete', 'task_id': task_id})
        comment_id = json.loads(comment_response.data)['id']
        
        response = client.delete(f'/api/comments/{comment_id}')
        assert response.status_code == 200
        
        # Verify comment is deleted
        response = client.get(f'/api/comments/{task_id}')
        data = json.loads(response.data)
        assert len(data) == 0