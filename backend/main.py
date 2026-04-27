import os

from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routes import items, receipts

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Pantry Tracker API")

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://pantrypal-nine-pi.vercel.app",
    "https://pantrypal-git-main-jencguos-projects.vercel.app",
    "https://pantrypal-1m0mcapil-jencguos-projects.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(receipts.router, prefix="/receipts", tags=["receipts"])
app.include_router(items.router, prefix="/items", tags=["items"])
