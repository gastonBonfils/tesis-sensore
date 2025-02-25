from fastapi import APIRouter
from src.db.db_manager import getLastHours
router = APIRouter()


# @router.get("/users/", tags=["users"])
# async def read_users():
#     return [{"username": "Rick"}, {"username": "Morty"}]


# @router.get("/users/me", tags=["users"])
# async def read_user_me():
#     return {"username": "fakecurrentuser"}


# @router.get("/users/{username}", tags=["users"])
# async def read_user(username: str):
#     return {"username": username}

@router.get("/mediciones/{molino}", tags=["mediciones"])
async def get_mediciones(molino: str, last_hours : int):
    return getLastHours(molino_id=molino, last_hours=last_hours)
    
