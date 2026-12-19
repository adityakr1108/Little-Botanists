import os
from typing import Annotated
from fastapi import BackgroundTasks, APIRouter, Depends, status, HTTPException
from ..customer_email import queue_email
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from ..models import PasswordReset, Users
from ..password_reset import complete_password_reset, request_password_reset
from ..database import SessionLocal
from sqlalchemy.orm import Session
from pydantic import BaseModel, ValidationError, model_validator, constr, Field
from datetime import datetime, timezone, timedelta
from validator_collection import validators
from jose import jwt, JWTError
from dotenv import load_dotenv
import bcrypt


load_dotenv()


# utc timezone
UTC_TIMEZONE = timezone.utc

# JWT Configs
JWT_SECRET = os.getenv('JWT_SECRET')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_DAYS = 7


# user api router
router = APIRouter(
    prefix='/user',
    tags=['user']
)


# get db
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]






# User creation model
class UserCreationRequest(BaseModel):
    first_name : str
    last_name : str | None = Field(default=None)
    email : constr(to_lower=True)
    password : str
    confirm_password : str


    # passwords validation
    @model_validator(mode='after')
    def validate_passwords(self):
        """Password and Confirm password validator"""
        pw1 = self.password
        pw2 = self.confirm_password

        if pw1 is not None and pw2 is not None and pw1 != pw2:
            raise ValueError('passwords do not match')

        return self


    @model_validator(mode='after')
    def check_email(self):
        """Email validator"""
        try:
            validators.email(self.email)
        except:
            raise ValueError("invalid email")

        return self


# user login model for jwt token
class UserLoginRequest(BaseModel):
    email : constr(to_lower=True)
    password : str


    @model_validator(mode='after')
    def check_email(self):
        """Email validator"""
        try:
            validators.email(self.email)
        except:
            raise ValueError("invalid email")

        return self


# user public response model
class UserPublicResponse(BaseModel):
    id : int
    first_name : str
    last_name : str = Field(default=None)


    class Config:
        from_attributes = True



# user personal response model
class UserPrivateResponse(UserPublicResponse):
    email : str
    created_at : datetime




# jwt token model
class Token(BaseModel):
    access_token : str
    token_type : str


oauth2_bearer = OAuth2PasswordBearer(tokenUrl='user/token')


# returns user uuid by validating jwt token
def get_current_user(db: db_dependency, jwt_token: Annotated[str, Depends(oauth2_bearer)]) -> int:
    try:
        payload = jwt.decode(jwt_token, key=JWT_SECRET, algorithms=[JWT_ALGORITHM])

        user_id = payload.get("id")
        exp = payload.get("exp")
        if not isinstance(user_id, int) or not isinstance(exp, (int, float)) or exp <= datetime.now(UTC_TIMEZONE).timestamp():
            raise JWTError("Invalid token claims")

        reset = db.get(PasswordReset, user_id)
        if payload.get("session_version", 0) != (reset.session_version if reset else 0):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="user not authenticated"
            )

        return int(user_id)


    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="user not authenticated"
        )


# user dependency for getting current user
user_dependency = Annotated[int, Depends(get_current_user)]



# create a new user
@router.post('/create', status_code=status.HTTP_201_CREATED)
async def create_user(db : db_dependency, create_user_request: UserCreationRequest, tasks: BackgroundTasks):

    # check email already used or not


    # email
    user = db.query(Users).filter(Users.email == create_user_request.email).first()

    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='email already used.'
        )


    # hashing password (store as string so DB/ORM don't corrupt binary)
    hashed_password = bcrypt.hashpw(
        create_user_request.confirm_password.encode("utf-8"),
        bcrypt.gensalt(),
    ).decode("utf-8")

    creation_time = datetime.now(UTC_TIMEZONE)

    # now creating user model for db
    user_model = Users(
        email = create_user_request.email,
        first_name=create_user_request.first_name,
        last_name=create_user_request.last_name,
        hashed_password=hashed_password,
        created_at = creation_time,
    )

    # saving user to db
    db.add(user_model)
    db.commit()
    queue_email(tasks, "welcome", user_model.email)


    return {
        "detail" : 'user created successfully.'
    }



class PasswordResetRequest(BaseModel):
    email: str = Field(min_length=1, max_length=254)


class PasswordResetCompletion(BaseModel):
    token: str = Field(pattern=r"^[A-Za-z0-9_-]{43}$")
    password: str = Field(min_length=15, max_length=72)


@router.post("/password-reset/request", status_code=status.HTTP_202_ACCEPTED)
def start_password_reset(request: PasswordResetRequest, tasks: BackgroundTasks):
    tasks.add_task(request_password_reset, request.email.strip().lower())
    return {"detail": "If an account exists for that email, we will send a reset link."}


@router.post("/password-reset/complete")
def finish_password_reset(request: PasswordResetCompletion, db: db_dependency):
    if len(request.password.encode("utf-8")) > 72:
        raise HTTPException(status_code=400, detail="Use a password of no more than 72 UTF-8 bytes.")
    if not complete_password_reset(db, request.token, request.password):
        raise HTTPException(status_code=400, detail="This reset link is invalid or expired. Request a new one.")
    return {"detail": "Password changed. Sign in with your new password."}


# returns jwt token for api authentication
@router.post('/token', status_code=status.HTTP_200_OK, response_model=Token)
async def get_jwt_token(db : db_dependency, form_data: OAuth2PasswordRequestForm = Depends()):

    # checking user in db
    account = (
        db.query(Users, PasswordReset.session_version)
        .outerjoin(PasswordReset, PasswordReset.user_id == Users.id)
        .filter(Users.email == form_data.username.strip().lower())
        .first()
    )
    if account is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email and password"
        )


    user, session_version = account
    # Stored hash must be string or bytes; bcrypt.checkpw needs bytes.
    stored = user.hashed_password
    if not stored or not isinstance(stored, (str, bytes)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email and password",
        )
    stored_bytes = stored.encode("utf-8") if isinstance(stored, str) else stored
    try:
        if not bcrypt.checkpw(form_data.password.encode("utf-8"), stored_bytes):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="invalid email and password",
            )
    except (ValueError, TypeError):
        # Invalid/corrupt hash in DB (e.g. from older storage); treat as wrong password
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email and password",
        )

    # creating jwt token
    payload = {
        "id" : user.id,
        "session_version": session_version or 0,
        "email" : user.email,
        "first_name" : user.first_name,
        "last_name" : user.last_name,
        "exp" : datetime.now(UTC_TIMEZONE) + timedelta(days=JWT_EXPIRATION_DAYS)
    }

    jwt_token = jwt.encode(payload, key=JWT_SECRET, algorithm=JWT_ALGORITHM)

    return {
        "access_token": jwt_token,
        "token_type" : "Bearer"
    }



# get my user info
@router.get(
    '/me', status_code=status.HTTP_200_OK
)
async def get_user_me(db : db_dependency, user_id: user_dependency):
    # querying user data
    user = db.query(Users).filter(Users.id == user_id).first()

    if user.last_name is not None:
        return UserPrivateResponse(
            id=user.id,
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            created_at=user.created_at,
        )
    else:
        return UserPrivateResponse(
            id=user.id,
            first_name=user.first_name,
            email=user.email,
            created_at=user.created_at,
        )


