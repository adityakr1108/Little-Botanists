from fastapi import FastAPI, status
from .database import engine
from .public_cache import public_cache_lifespan
from .customer_email import log_mail_configuration
from .models import Base
from .routers import plants, users, garden, quiz
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

origins = ["*"]



# creating all models if not created
Base.metadata.create_all(bind = engine)


app = FastAPI(lifespan=public_cache_lifespan)
log_mail_configuration()
app.include_router(users.router)
app.include_router(plants.router)
app.include_router(garden.router)
app.include_router(quiz.router)


# Todo: Congigure cors for FE
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "backend is running"}

# # start the api server
# if __name__ == "__main__":
#     uvicorn.run(host='0.0.0.0', port=8088, reload=True)