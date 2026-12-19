from .database import Base
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Float
from sqlalchemy.dialects.postgresql import ARRAY
from datetime import datetime




# user data model
class Users(Base):
    """
    DB model for users
    """

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=True)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False)




class GoogleIdentity(Base):
    __tablename__ = "google_identities"

    subject = Column(String(255), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)


class GoogleSignInNonce(Base):
    __tablename__ = "google_sign_in_nonces"

    nonce = Column(String(64), primary_key=True)
    expires_at = Column(Integer, nullable=False, index=True)


class UserMobile(Base):
    __tablename__ = "user_mobile_numbers"

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    mobile = Column(String(16), nullable=False)


class PasswordReset(Base):
    __tablename__ = "password_resets"

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    token_digest = Column(String(64), unique=True, nullable=True)
    requested_at = Column(DateTime(timezone=True), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    session_version = Column(Integer, nullable=False)


class Plants(Base):
    """
    DB Model for plants
    """

    __tablename__ = "plants"

    id = Column(Integer, primary_key=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    plant_type = Column(String, nullable=False)
    image = Column(String, nullable=True, default=None)
    scientific_name = Column(String)
    region = Column(ARRAY(String), nullable=False)
    diseases_treated = Column(ARRAY(String), nullable=False)
    slug = Column(String, unique=True, nullable=False, index=True)
    added_at = Column(DateTime, nullable=False)



class GardenPlantation(Base):

    "DB Model for Plants in garden"

    __tablename__ = "garden_plant"


    id = Column(Integer, primary_key=True, index=True, nullable=False)
    model = Column(String, nullable=False)
    x = Column(Float, nullable=False)
    y = Column(Float, nullable=False)
    z = Column(Float, nullable=False)
    scale_x = Column(Float, nullable=False)
    scale_y = Column(Float, nullable=False)
    scale_z = Column(Float, nullable=False)




class GardenObjects(Base):

    "DB Model for Plants in garden"

    __tablename__ = "garden_objects"


    id = Column(Integer, primary_key=True, index=True, nullable=False)
    model = Column(String, nullable=False)
    x = Column(Float, nullable=False)
    y = Column(Float, nullable=False)
    z = Column(Float, nullable=False)
    scale_x = Column(Float, nullable=False)
    scale_y = Column(Float, nullable=False)
    scale_z = Column(Float, nullable=False)


class Garden(Base):
    """DB Model for garden"""

    __tablename__ = "garden"


    id = Column(Integer, primary_key=True, index=True, nullable=False)
    slug = Column(String, index=True, nullable=False)
    title = Column(String)
    description = Column(String)
    texture = Column(String)
    banner = Column(String)
    is_locked = Column(Boolean, default=False)
    plantation_ids = Column(ARRAY(Integer), nullable=False)
    object_ids = Column(ARRAY(Integer))


class Question(Base):
    """DB model for quiz questions"""

    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    image = Column(String, nullable=True)
    option_a = Column(String, nullable=False)
    option_b = Column(String, nullable=False)
    option_c = Column(String, nullable=False)
    option_d = Column(String, nullable=False)
    category = Column(String, nullable=False)
    correct_option = Column(String, nullable=False)



class Quiz(Base):
    """DB Model for quiz"""

    __tablename__ = "quiz"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    user = Column(ForeignKey('users.id'))
    description = Column(String)
    image = Column(String)
    category = Column(String)
    questions = Column(ARRAY(Integer))
    started_at = Column(DateTime, nullable=False)
    finished_at = Column(DateTime, nullable=True)


class QuizResult(Base):
    """DB Model for quiz result"""

    __tablename__ = "quiz_result"

    id = Column(Integer, primary_key=True, index=True)
    quiz = Column(ForeignKey('quiz.id'))
    user = Column(ForeignKey('users.id'))
    answers = Column(ARRAY(String), nullable=False)
    score = Column(Integer, nullable=False)
    submitted_at = Column(DateTime, nullable=False)


class TrailQuizAttempt(Base):
    __tablename__ = "trail_quiz_attempts"

    user = Column(ForeignKey("users.id"), primary_key=True)
    attempt_id = Column(String(36), primary_key=True)
    garden = Column(String(40), nullable=False)
    answers = Column(ARRAY(Integer), nullable=False)
    score = Column(Integer, nullable=False)
    submitted_at = Column(DateTime(timezone=True), nullable=False)
