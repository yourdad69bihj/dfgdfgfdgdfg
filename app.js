from flask import Flask, request
from flask_socketio import SocketIO, emit
import random

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")

users = {} 
queue = []

@socketio.on('register')
def register(data):
    users[request.sid] = data['name']

@socketio.on('find_match')
def find_match():
    sid = request.sid
    if sid not in queue:
        if queue:
            partner = queue.pop(0)
            emit('match_found', room=sid)
            emit('match_found', room=partner)
        else:
            queue.append(sid)

@socketio.on('stop_search')
def stop_search():
    sid = request.sid
    if sid in queue:
        queue.remove(sid)

@socketio.on('disconnect')
def handle_disconnect():
    sid = request.sid
    if sid in queue:
        queue.remove(sid)

if __name__ == '__main__':
    socketio.run(app)