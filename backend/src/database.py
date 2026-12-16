import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from dotenv import load_dotenv



load_dotenv()


# SQLite database uri
SQLALCHEMY_DATABASE_URI = os.getenv('DB_URI')

if SQLALCHEMY_DATABASE_URI is None:
    raise ValueError('Set DB URI in .env to run the app')


# creating db engine
engine = create_engine(SQLALCHEMY_DATABASE_URI)

# orm session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


Base = declarative_base()