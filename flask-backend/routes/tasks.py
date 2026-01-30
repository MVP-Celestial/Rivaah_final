from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from models.task import Task

tasks_bp = Blueprint('tasks', __name__)


# -------------------------
# GET TASKS
# -------------------------
@tasks_bp.route('', methods=['GET'])
@jwt_required()
def get_tasks():
    try:
        user_id = get_jwt_identity()  # ✅ string user_id
        db = current_app.db

        tasks_data = db.tasks.find(
            {'user_id': ObjectId(user_id)}
        ).sort('created_at', -1)

        tasks = [Task.from_dict(task).to_json() for task in tasks_data]

        return jsonify({'tasks': tasks}), 200

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


# -------------------------
# CREATE TASK
# -------------------------
@tasks_bp.route('', methods=['POST'])
@jwt_required()
def create_task():
    try:
        user_id = get_jwt_identity()

        data = request.get_json()
        if not data or not data.get('text'):
            return jsonify({'error': 'Task text is required'}), 400

        text = data.get('text', '').strip()
        completed = data.get('completed', False)

        if not text:
            return jsonify({'error': 'Task text cannot be empty'}), 400

        task = Task(
            user_id=ObjectId(user_id),
            text=text,
            completed=completed
        )

        db = current_app.db
        db.tasks.insert_one(task.to_dict())

        return jsonify({
            'message': 'Task created successfully',
            'task': task.to_json()
        }), 201

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


# -------------------------
# UPDATE TASK
# -------------------------
@tasks_bp.route('/<task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    try:
        user_id = get_jwt_identity()
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Request body is required'}), 400

        db = current_app.db

        task_data = db.tasks.find_one({
            '_id': ObjectId(task_id),
            'user_id': ObjectId(user_id)
        })

        if not task_data:
            return jsonify({'error': 'Task not found or unauthorized'}), 404

        update_fields = {'updated_at': datetime.utcnow()}

        if 'text' in data:
            text = data.get('text', '').strip()
            if not text:
                return jsonify({'error': 'Task text cannot be empty'}), 400
            update_fields['text'] = text

        if 'completed' in data:
            update_fields['completed'] = bool(data.get('completed'))

        db.tasks.update_one(
            {'_id': ObjectId(task_id)},
            {'$set': update_fields}
        )

        updated_task = Task.from_dict(
            db.tasks.find_one({'_id': ObjectId(task_id)})
        )

        return jsonify({
            'message': 'Task updated successfully',
            'task': updated_task.to_json()
        }), 200

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


# -------------------------
# DELETE TASK
# -------------------------
@tasks_bp.route('/<task_id>', methods=['DELETE'])
@jwt_required()
def delete_task(task_id):
    try:
        user_id = get_jwt_identity()
        db = current_app.db

        result = db.tasks.delete_one({
            '_id': ObjectId(task_id),
            'user_id': ObjectId(user_id)
        })

        if result.deleted_count == 0:
            return jsonify({'error': 'Task not found or unauthorized'}), 404

        return jsonify({'message': 'Task deleted successfully'}), 200

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500
