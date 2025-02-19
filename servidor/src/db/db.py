from sqlalchemy import create_engine
from sqlalchemy_utils import create_database, database_exists
from dotenv import load_dotenv
import os


# Load environment variables from .env file
load_dotenv()

# Get user and password from environment variables
user = os.getenv("DB_USER")
password = os.getenv("DB_PASSWORD")
# Connect to the database

# print(user, password)
engine = create_engine(f"mysql+mysqlconnector://{user}:{password}@localhost")
engine.execute()

# Test the connection
connection = engine.connect()

