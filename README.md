# Branded QR Studio

A professional web application for creating customizable, branded QR codes with advanced features like logo integration, color customization, and dynamic QR routing.

## Features

-   **Customizable Design:**
    -   Set custom foreground and background colors.
    -   Real-time preview of QR code changes.
-   **Logo Integration:**
    -   Upload organization logos to overlay on QR codes.
    -   High error correction level ensures scannability even with logos.
-   **Download Options:**
    -   Export as high-quality PNG or JPG images.
    -   (Pro) Export as Vector SVG.
-   **User Account System:**
    -   User registration and login.
    -   Role-based features (Free vs Pro).
-   **Dynamic QR Codes (Pro):**
    -   Create short URLs that redirect to your destination.
    -   Edit destination URLs after printing.

## Technology Stack

### Frontend
-   **HTML5 & CSS3:** Modern, responsive UI with custom styling.
-   **JavaScript (Vanilla):** Client-side logic for interactivity and state management.
-   **Libraries:**
    -   [QRious](https://github.com/neocotic/qrious): QR code generation.
    -   [Lucide](https://lucide.dev/): Beautiful & consistent icons.
    -   [Chart.js](https://www.chartjs.org/): Data visualization (Analytics).

### Backend
-   **Python 3.x**
-   **Flask:** Lightweight WSGI web application framework.
-   **Flask-SQLAlchemy:** ORM for database interactions.
-   **Flask-JWT-Extended:** JWT based authentication.
-   **SQLite:** Simple, file-based database for development.

## Setup Instructions

### Prerequisites
-   Python 3.8 or higher
-   Node.js (Optional, for serving frontend if preferred over Python)

### 1. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Run the backend server:

```bash
python app.py
```
The API will be available at `http://localhost:5000`.

### 2. Frontend Setup

You can serve the root directory using any static file server.

**Using Python:**
Open a new terminal in the project root (where `index.html` is located):

```bash
python -m http.server 8000
```

**Access the App:**
Open your browser and navigate to `http://localhost:8000`.

## Project Structure

```
brand-qr-code-app/
├── backend/            # Flask API and Database
│   ├── app.py          # Application entry point
│   ├── models.py       # Database models
│   ├── routes.py       # API endpoints
│   └── requirements.txt
├── index.html          # Main application UI
├── app.js              # Frontend logic
├── auth.js             # Authentication logic
└── style.css           # Custom styles
```

## Usage

1.  **Generate QR:** Enter a URL and customize colors.
2.  **Add Logo:** Upload an image to place in the center of the QR code.
3.  **Sign Up:** Create an account to access Pro features.
4.  **Save/Download:** Save your design or download the image file.

## License

[MIT](https://choosealicense.com/licenses/mit/)
