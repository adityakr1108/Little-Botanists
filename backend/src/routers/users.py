import os
from typing import Annotated
from fastapi import BackgroundTasks, APIRouter, Depends, status, HTTPException
from ..customer_email import queue_email
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from ..models import Users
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
async def get_current_user(jwt_token : Annotated[str, Depends(oauth2_bearer)]) -> int:
    try:
        payload = jwt.decode(jwt_token, key=JWT_SECRET, algorithms=[JWT_ALGORITHM])

        # checking expiry of token
        print(payload)

        user_id = payload.get("id")
        exp = payload.get("exp")

        if user_id is None or exp < datetime.now(UTC_TIMEZONE).timestamp():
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



# returns jwt token for api authentication
@router.post('/token', status_code=status.HTTP_200_OK, response_model=Token)
async def get_jwt_token(db : db_dependency, form_data: OAuth2PasswordRequestForm = Depends()):

    # checking user in db
    user = db.query(Users).filter(Users.email == form_data.username).first()


    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="invalid email and password"
        )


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


