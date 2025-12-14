from app import app, db, User
import sys

email = sys.argv[1] if len(sys.argv) > 1 else 'api3@test.com'

with app.app_context():
    u = User.query.filter_by(email=email).first()
    if u:
        u.is_pro = True
        db.session.commit()
        print(f"User {email} upgraded")
    else:
        print("User not found")
