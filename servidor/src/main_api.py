from typing import Union

from fastapi import FastAPI
from src.backend.routes import  mediciones

app = FastAPI()

app.include_router(mediciones.router)




@app.get("/")
def read_root():
    return {"Hello": "World"}


