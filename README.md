# SprayBin 
Simple tool for climbers to exchange their spraywall creations. No registration needed. ML powered auto hold selection. Perma links.
## Tech Stack
Frontend: React (Vite), Tailwind CSS (Mobile-first, responsive grid layout)

Backend: Python Flask (REST API, runs ML pipeline)

Database & Auth: Supabase (PostgreSQL, Storage Buckets, Row Level Security)

AI/ML Pipeline: YOLOv8 (Ultralytics)

Data Annotation: Roboflow
## Run the thing (.env)

To run this project, you must place `.env` files directly in the root of the frontend and backend directories.

### Frontend Conf

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```
### Backend Conf

```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_or_service_key
```
## Supabase
The database structure bellow above it crucial. You also need to have public (permission to insert and select for anonymous users) 'Walls' folder in storage.
## Database structure:
<img width="1538" height="792" alt="supabase-schema-ehdcwhenqvxfbkbzzlfg" src="https://github.com/user-attachments/assets/17e01ec6-fe35-4854-91f8-c35830c8b8f9" />

## Screenshots:
<img width="452" height="802" alt="spray1" src="https://github.com/user-attachments/assets/667018e6-97a9-4c88-aba3-b4f49082d8ac" />
<img width="432" height="781" alt="spray4" src="https://github.com/user-attachments/assets/55ead3d2-24ba-4e49-8e75-c218747d5923" />
<img width="442" height="777" alt="spray2" src="https://github.com/user-attachments/assets/d31df1be-609a-4ed1-99c7-86b5224e7863" />
<img width="366" height="681" alt="spray3" src="https://github.com/user-attachments/assets/58b1733e-2913-42cd-bc60-7cfd237720cd" />



