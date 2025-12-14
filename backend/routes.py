from flask import request, jsonify, redirect
from app import app, db
from models import User, QRCode, Scan
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import uuid
import json
from datetime import datetime

# --- Auth Routes ---
@app.route('/api/v1/user/signup', methods=['POST'])
def signup():
    data = request.get_json()
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email already exists'}), 400
    
    # In prod, hash password here
    new_user = User(email=data['email'], password=data['password'])
    db.session.add(new_user)
    db.session.commit()
    
    access_token = create_access_token(identity=str(new_user.id))
    return jsonify({'token': access_token, 'user': {'name': data.get('name', 'User'), 'email': new_user.email, 'isPro': new_user.is_pro}}), 201

@app.route('/api/v1/user/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.password == data['password']: # Plaintext for demo only
        access_token = create_access_token(identity=str(user.id))
        return jsonify({'token': access_token, 'user': {'name': user.email.split('@')[0], 'email': user.email, 'isPro': user.is_pro}}), 200
    
    return jsonify({'message': 'Invalid credentials'}), 401

# --- QR Management Routes ---
@app.route('/api/v1/codes', methods=['POST'])
@jwt_required()
def create_code():
    user_id = get_jwt_identity()
    user = db.session.get(User, user_id)
    
    if not user.is_pro:
        return jsonify({'message': 'Dynamic Codes are a Pro feature'}), 403

    data = request.get_json()
    short_code = str(uuid.uuid4())[:8]
    
    new_qr = QRCode(
        short_code=short_code,
        target_url=data['url'],
        design_config=json.dumps(data.get('design', {})),
        user_id=user_id
    )
    db.session.add(new_qr)
    db.session.commit()
    
    return jsonify({
        'short_code': short_code,
        'dynamic_url': f'http://localhost:5000/qr/r/{short_code}'
    }), 201

@app.route('/api/v1/codes', methods=['GET'])
@jwt_required()
def list_codes():
    user_id = get_jwt_identity()
    qrs = QRCode.query.filter_by(user_id=user_id).all()
    
    output = []
    for qr in qrs:
        output.append({
            'id': qr.id,
            'short_code': qr.short_code,
            'url': qr.target_url,
            'dynamic_url': f'http://localhost:5000/qr/r/{qr.short_code}',
            'created_at': qr.created_at.isoformat(),
            'scans': len(qr.scans)
        })
    return jsonify(output), 200

# --- Redirection Route ---
@app.route('/qr/r/<short_code>', methods=['GET'])
def redirect_to_target(short_code):
    qr = QRCode.query.filter_by(short_code=short_code).first_or_404()
    
    # Log Scan
    new_scan = Scan(
        qr_id=qr.id,
        ip_address=request.remote_addr,
        user_agent=request.headers.get('User-Agent')
    )
    db.session.add(new_scan)
    db.session.commit()
    
    # Ensure protocol exists
    target = qr.target_url
    if not target.startswith(('http://', 'https://')):
        target = 'https://' + target
        
    return redirect(target)

# --- Analytics Route ---
@app.route('/api/v1/codes/<int:code_id>/analytics', methods=['GET'])
@jwt_required()
def get_analytics(code_id):
    # Verify ownership
    user_id = get_jwt_identity()
    qr = db.session.get(QRCode, code_id)
    
    # Ownership check
    # Note: user_id from jwt is string because we cast it earlier, but db stores int. 
    # Let's handle safe comparison
    if not qr or str(qr.user_id) != str(user_id):
        return jsonify({'message': 'Not found or unauthorized'}), 404
        
    scans = Scan.query.filter_by(qr_id=code_id).all()
    
    # Aggregate Trends (Group by Date)
    trends = {}
    for scan in scans:
        date_str = scan.timestamp.strftime('%Y-%m-%d')
        trends[date_str] = trends.get(date_str, 0) + 1
        
    scan_trend = [{'day': k, 'count': v} for k, v in trends.items()]
    scan_trend.sort(key=lambda x: x['day'])
    
    # Aggregate Locations (Mocked based on IP or Random)
    # in a real app, use GeoIP2 or similar. 
    # For demo, we will fake it deterministically based on IP last digit
    locations = {}
    for scan in scans:
        # Mock Country Logic
        ip_end = int(scan.ip_address.split('.')[-1]) if scan.ip_address and '.' in scan.ip_address else 0
        if ip_end % 3 == 0: country = "US"
        elif ip_end % 3 == 1: country = "IN"
        else: country = "DE"
        
        locations[country] = locations.get(country, 0) + 1
        
    top_locations = [{'country': k, 'count': v} for k, v in locations.items()]
    top_locations.sort(key=lambda x: x['count'], reverse=True)

    return jsonify({
        'total_scans': len(scans),
        'target_url': qr.target_url,
        'scan_trend': scan_trend,
        'top_locations': top_locations
    }), 200
