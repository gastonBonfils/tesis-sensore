from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse

from src.backend.routes import (
    mediciones,
    graficos,
    datos_route,
    control_route,
    ajustes_route,
    datos_definitivos_route,
)
import uvicorn

app = FastAPI()

app.mount(
    "/sensores",
    StaticFiles(directory="./src/frontend", html=True),
    name="frontend",
)

origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(mediciones.router)
app.include_router(graficos.router)
app.include_router(datos_route.router)
app.include_router(control_route.router)
app.include_router(ajustes_route.router)
app.include_router(datos_definitivos_route.router)


@app.get("/")
def redirect_to_sensores():
    return RedirectResponse(url="/sensores")


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", reload=True, port=8080)
