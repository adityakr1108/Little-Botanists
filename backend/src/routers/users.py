import os
import re
from uuid import uuid4
from typing import Annotated
from fastapi import BackgroundTasks, APIRouter, Depends, status, HTTPException
from ..account_sessions import SESSION_TTL, redis_session_operation
from ..customer_email import queue_email
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from ..models import GoogleIdentity, PasswordReset, UserMobile, Users
from ..google_identity import GoogleCredential, consume_google_nonce, verify_google
from sqlalchemy.exc import IntegrityError
from ..password_reset import complete_password_reset, password_policy_issue, request_password_reset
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
    mobile: str = Field(min_length=1, max_length=40)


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
    last_name: str | None = None


    class Config:
        from_attributes = True



# user personal response model
class UserPrivateResponse(UserPublicResponse):
    email : str
    created_at : datetime
    google_linked: bool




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

        if payload.get("redis_session") and not redis_session_operation("check", user_id, jwt_token):
            raise JWTError("Session expired or ended")
        return int(user_id)


    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="user not authenticated"
        )


# user dependency for getting current user
user_dependency = Annotated[int, Depends(get_current_user)]


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(user_id: user_dependency, token: Annotated[str, Depends(oauth2_bearer)]):
    claims = jwt.decode(token, key=JWT_SECRET, algorithms=[JWT_ALGORITHM])
    if claims.get("redis_session"):
        redis_session_operation("delete", user_id, token)



def normalize_mobile(value):
    mobile = re.sub(r"[ ()-]", "", value.strip())
    if not re.fullmatch(r"\+?[0-9]{7,15}", mobile):
        raise HTTPException(status_code=400, detail="Enter a valid mobile number with 7 to 15 digits.")
    return mobile


# create a new user
@router.post('/create', status_code=status.HTTP_201_CREATED)
async def create_user(db : db_dependency, create_user_request: UserCreationRequest, tasks: BackgroundTasks):

    issue = password_policy_issue(create_user_request.password)
    if issue:
        raise HTTPException(status_code=400, detail=issue)

    mobile = normalize_mobile(create_user_request.mobile)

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
    db.flush()
    db.add(UserMobile(user_id=user_model.id, mobile=mobile))
    db.commit()
    queue_email(tasks, "welcome", user_model.email)


    return {
        "detail" : 'user created successfully.'
    }



class PasswordResetRequest(BaseModel):
    email: str = Field(min_length=1, max_length=254)


class PasswordResetCompletion(BaseModel):
    token: str = Field(pattern=r"^[A-Za-z0-9_-]{43}$")
    password: str


@router.post("/password-reset/request", status_code=status.HTTP_202_ACCEPTED)
def start_password_reset(request: PasswordResetRequest, tasks: BackgroundTasks):
    tasks.add_task(request_password_reset, request.email.strip().lower())
    return {"detail": "If an account exists for that email, we will send a reset link."}


@router.post("/password-reset/complete")
def finish_password_reset(request: PasswordResetCompletion, db: db_dependency):
    issue = password_policy_issue(request.password)
    if issue:
        raise HTTPException(status_code=400, detail=issue)
    if not complete_password_reset(db, request.token, request.password):
        raise HTTPException(status_code=400, detail="This reset link is invalid or expired. Request a new one.")
    return {"detail": "Password changed. Sign in with your new password."}


# returns jwt token for api authentication
@router.post('/token', status_code=status.HTTP_200_OK, response_model=Token)
def get_jwt_token(db : db_dependency, form_data: OAuth2PasswordRequestForm = Depends()):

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

    return issue_session(user, session_version)


def issue_session(user, session_version=0):
    use_redis = bool(os.getenv("REDIS_URL", "").strip())
    payload = {
        "id" : user.id,
        "jti": uuid4().hex,
        "redis_session": use_redis,
        "session_version": session_version or 0,
        "email" : user.email,
        "first_name" : user.first_name,
        "last_name" : user.last_name,
        "exp" : datetime.now(UTC_TIMEZONE) + timedelta(seconds=SESSION_TTL)
    }

    jwt_token = jwt.encode(payload, key=JWT_SECRET, algorithm=JWT_ALGORITHM)
    if use_redis:
        redis_session_operation("create", user.id, jwt_token)

    return {
        "access_token": jwt_token,
        "token_type" : "Bearer"
    }



@router.post("/google")
def google_sign_in(request: GoogleCredential, db: db_dependency, tasks: BackgroundTasks):
    claims, nonce = verify_google(request)
    subject = claims["sub"]
    existing = (
        db.query(Users, PasswordReset.session_version)
        .join(GoogleIdentity, GoogleIdentity.user_id == Users.id)
        .outerjoin(PasswordReset, PasswordReset.user_id == Users.id)
        .filter(GoogleIdentity.subject == subject)
        .first()
    )
    if existing:
        user, session_version = existing
        consume_google_nonce(db, nonce)
        result = issue_session(user, session_version)
        db.commit()
        return result

    email = claims["email"].lower()
    if db.query(Users.id).filter(Users.email == email).first():
        raise HTTPException(409, "This email already has a password account. Sign in with your password once, then link Google from My profile.")
    if not (email.endswith("@gmail.com") or claims.get("hd")):
        raise HTTPException(400, "Use a Gmail or Google Workspace account, or create an account with email first.")

    first_name = claims.get("given_name") or claims.get("name")
    last_name = claims.get("family_name")
    user = Users(
        email=email,
        first_name=first_name[:120] if isinstance(first_name, str) else "Learner",
        last_name=last_name[:120] if isinstance(last_name, str) else None,
        hashed_password="!",
        created_at=datetime.now(UTC_TIMEZONE),
    )
    try:
        consume_google_nonce(db, nonce)
        db.add(user)
        db.flush()
        db.add(GoogleIdentity(subject=subject, user_id=user.id))
        result = issue_session(user)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "The account already exists. Try signing in again.") from None
    queue_email(tasks, "welcome", email)
    return result


@router.post("/google/link")
def link_google(request: GoogleCredential, db: db_dependency, user_id: user_dependency):
    claims, nonce = verify_google(request)
    user = db.query(Users).filter(Users.id == user_id).with_for_update().first()
    if user is None or user.email.lower() != claims["email"].lower():
        raise HTTPException(400, "Choose the Google account with the same email as your Little Botanists account.")
    linked = db.query(GoogleIdentity).filter(GoogleIdentity.user_id == user_id).first()
    if linked is not None and linked.subject != claims["sub"]:
        raise HTTPException(409, "This Little Botanists account already has a Google sign-in linked.")
    try:
        consume_google_nonce(db, nonce)
        if linked is None:
            db.add(GoogleIdentity(subject=claims["sub"], user_id=user_id))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "That Google account is already linked.") from None
    return {"detail": "Google sign-in linked."}


# get my user info
@router.get(
    '/me', status_code=status.HTTP_200_OK
)
async def get_user_me(db : db_dependency, user_id: user_dependency):
    result = (
        db.query(Users, GoogleIdentity.user_id)
        .outerjoin(GoogleIdentity, GoogleIdentity.user_id == Users.id)
        .filter(Users.id == user_id)
        .first()
    )
    if result is None:
        raise HTTPException(status_code=401, detail="Sign in to view your profile.")

    user, linked_user_id = result
    return UserPrivateResponse(
        id=user.id,
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        created_at=user.created_at,
        google_linked=linked_user_id is not None,
    )
