from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
import os

app = Flask(__name__)

# Config
app.config['SECRET_KEY'] = 'dev-secret-key-change-in-prod'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///site.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'jwt-secret-key-change-in-prod'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400  # 1 day

# Extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# Import Routes (After app initialization to avoid circular imports if using global app)
# Better pattern is blueprints, but keeping it simple for this file structure
from routes import *

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
