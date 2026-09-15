# CampusOS Python Backend (FastAPI)

This is the Python compute layer for CampusOS, designed to run alongside the Next.js frontend. 
It connects directly to your existing Supabase database using the keys in `../.env.local`.

## Getting Started

1. Create a virtual environment (optional but recommended):
```bash
python -m venv venv
venv\Scripts\activate  # Windows
# or
source venv/bin/activate # Mac/Linux
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the development server:
```bash
python main.py
```

4. View the interactive Swagger API Docs:
Open [http://localhost:8000/docs](http://localhost:8000/docs) in your browser.
