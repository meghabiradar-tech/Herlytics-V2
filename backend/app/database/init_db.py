from app.database.connection import engine, Base
from app.models import User, Cycle, Symptom

Base.metadata.create_all(bind=engine)

print("Herlytics database tables created successfully!")