import os
from app import create_app

app = create_app()

if __name__ == "__main__":
    is_dev = os.getenv("FLASK_ENV", "development") == "development"
    print("Club Connect Backend ready at http://127.0.0.1:5000 (keep this terminal open)")
    app.run(host="0.0.0.0", port=5000, debug=is_dev, use_reloader=False)
