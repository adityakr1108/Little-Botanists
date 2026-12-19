from fastapi import BackgroundTasks, APIRouter, status, HTTPException
from pydantic import BaseModel, Field, model_validator, field_validator
from .users import user_dependency, db_dependency, UTC_TIMEZONE
from ..models import Quiz, Question, QuizResult, TrailQuizAttempt, Users
from ..customer_email import email_configuration, queue_email
from enum import Enum
from typing import List, Dict
from datetime import datetime
from uuid import UUID
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import SQLAlchemyError
import logging
import random


router = APIRouter(
    prefix='/quiz',
    tags=['quiz']
)


QUESTION_CATEGORIES = [
    "Plant Image",
    "Medicinal",
    "Scientific Name"
]

# question model
class QuestionBase(BaseModel):
    title : str
    image : str | None = Field(default=None)
    option_a : str
    option_b : str
    option_c : str
    option_d : str
    category : str

    class Config:
        from_attributes = True

    @model_validator(mode='after')
    def validate_category(self):
        if self.category not in QUESTION_CATEGORIES:
            raise ValueError('Invalid question category')
        return self


    class Config:
        from_attributes = True

class QuestionCreate(QuestionBase):
    correct_option : str

    @model_validator(mode='after')
    def check_correct_option(self):

        options = [self.option_a, self.option_b, self.option_c, self.option_d]

        if len(set(options)) != 4:
            raise ValueError('all options must be unique')

        if self.correct_option not in options:
            raise ValueError('correct option must be among defined options')


        return self



class QuestionPublic(QuestionBase):
    id : int



class QuestionPrivate(QuestionCreate):
    id : int




class QuizBase(BaseModel):
    title : str
    description : str
    image : str | None = Field(default=None)
    category : str

    @model_validator(mode='after')
    def validate_category(self):
        if self.category not in QUESTION_CATEGORIES:
            raise ValueError('Invalid quiz category')
        return self

    class Config:
        from_attributes = True


class QuizInDb(QuizBase):
    id : int
    user : int
    started_at : datetime
    finished_at : datetime | None = Field(default=None)


class QuizNormalResponse(QuizInDb):
    questions : list[int]



class QuizFullResponse(QuizInDb):
    questions : List[QuestionPrivate | QuestionPublic]



class SubmitQuizRequest(BaseModel):
    quiz_id : int
    answers : Dict[int, str]



class QuizResultResponse(BaseModel):
    id : int
    user : int
    quiz : QuizFullResponse
    score : int
    answers : List[str]
    submitted_at : datetime


    class Config:
        from_attributes = True

def generate_quiz(db, quiz_id, view='public'):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()


    if quiz is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='quiz not found with provided id'
        )

    if view == 'private':
        question_model = QuestionPrivate
    else:
        question_model = QuestionPublic

    questions = []

    for question_id in quiz.questions:
        question = db.query(Question).filter(Question.id == question_id).first()

        if question is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail='question in quiz not found'
            )

        questions.append(question_model.model_validate(question))

    return QuizFullResponse(
        id=quiz.id,
        user = quiz.user,
        title=quiz.title,
        description=quiz.description,
        image=quiz.image,
        category=quiz.category,
        started_at=quiz.started_at,
        finished_at=quiz.finished_at,
        questions=questions
    )






# add question route
@router.post(
    '/question',
    status_code=status.HTTP_201_CREATED,
    response_model=QuestionPrivate
)
async def add_question(user : user_dependency, db : db_dependency, question_details : QuestionCreate):
    question = Question(**question_details.model_dump())

    db.add(question)
    db.commit()

    db.refresh(question)

    return question



# delete question
@router.delete(
    '/question/{question_id}',
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_question(question_id : int, db : db_dependency, user : user_dependency):

    # find question
    question = db.query(Question).filter(Question.id == question_id).first()


    # question not found
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"question with id {question_id} not found"
        )


    db.delete(question)
    db.commit()


# get all questions
@router.get(
    '/question/all',
    status_code=status.HTTP_200_OK,
    response_model=list[QuestionPublic]
    )
async def get_all_questions(db : db_dependency, user: user_dependency):

    questions = db.query(Question).all()

    return questions



# get question by id
@router.get(
    '/question/{question_id}',
    status_code=status.HTTP_200_OK,
    response_model=QuestionPublic
)
async def get_question_by_id(question_id : int, db : db_dependency, user: user_dependency):

    # get question
    question = db.query(Question).filter(Question.id == question_id).first()


    # handle question not found
    if question is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'question with id {question_id} not found'
        )


    return question




# create quiz with option ids
@router.post(
    '/create',
    status_code=status.HTTP_201_CREATED,
    response_model=QuizFullResponse
)
async def create_quiz(db : db_dependency, user : user_dependency, quiz_details : QuizBase):

    # check for exisiting created quiz of same category
    quiz = db.query(Quiz).filter((Quiz.category == quiz_details.category) & (Quiz.user == user)).first()

    if quiz:
        return generate_quiz(db, quiz.id, 'public')

    questions = db.query(Question).filter(Question.category == quiz_details.category).all()

    count = 10

    if len(questions) < count:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f'cannot create quiz, please add minimum 10 questions with category "{quiz_details.category}"'
        )

    question_ids = []
    while count > 0:
        question = random.choice(questions)

        if question.id not in question_ids:
            question_ids.append(question.id)
            count -= 1



    quiz_model = Quiz(**quiz_details.model_dump(), user=user, questions=question_ids, started_at=datetime.now(UTC_TIMEZONE))

    quiz = db.add(quiz_model)


    db.commit()
    db.refresh(quiz_model)

    return generate_quiz(db, quiz_model.id, 'public')



# get all quizzes
@router.get(
    '/all',
    status_code=status.HTTP_200_OK,
    response_model=list[QuizNormalResponse]
)
async def get_all_quiz(user : user_dependency, db : db_dependency, skip : int = 0, limit : int = 10):

    quizzes = db.query(Quiz).filter(Quiz.user == user).offset(skip).limit(10)

    return quizzes



# get single quiz by id
@router.get(
    '/{quiz_id}',
    status_code=status.HTTP_200_OK,
    response_model=QuizFullResponse
)
async def get_quiz_by_id(quiz_id : int, db : db_dependency, user : user_dependency):

    # check quiz id
    quiz = db.query(Quiz).filter((Quiz.id == quiz_id) & (Quiz.user == user)).first()


    if quiz is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="quiz with id not found"
        )


    return generate_quiz(db, quiz.id)



# submit quiz
@router.post(
    '/submit',
    status_code=status.HTTP_200_OK,
    response_model=QuizResultResponse
)
async def submit_quiz(db : db_dependency, user : user_dependency, quiz_submission : SubmitQuizRequest):

    # find quiz
    quiz = db.query(Quiz).filter((Quiz.id == quiz_submission.quiz_id) & (Quiz.user == user)).first()

    if quiz is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'quiz with {quiz_submission.quiz_id} not found'
        )

    if quiz.finished_at is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f'quiz {quiz_submission.quiz_id} already submitted'
        )


    score = 0

    answers = []
    # question_counts =
    for question_id in quiz.questions:
        if question_id not in quiz_submission.answers:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f'invalid question present to answer'
            )
        question = db.query(Question).filter(Question.id == question_id).first()
        answered_option = quiz_submission.answers[question_id]

        if answered_option == question.correct_option:
            score += 1

        answers.append(answered_option)


    quiz.finished_at = datetime.now(UTC_TIMEZONE)

    db.add(quiz)
    db.commit()

    db.refresh(quiz)


    quiz_result = QuizResult(
        quiz=quiz.id,
        user=user,
        answers=answers,
        score=score,
        submitted_at=datetime.now(UTC_TIMEZONE)
    )

    db.add(quiz_result)
    db.commit()

    db.refresh(quiz_result)

    quiz_result.quiz = generate_quiz(db=db, quiz_id=quiz_result.quiz, view='private')


    return quiz_result


# get all quiz submissions
@router.get(
    '/submission/all',
    status_code=status.HTTP_200_OK,
    response_model=List[QuizResultResponse]
)
async def get_all_quiz_submissions(user : user_dependency, db : db_dependency):

    quiz_results = db.query(QuizResult).filter((QuizResult.user == user)).all()

    for quiz_model in quiz_results:
        quiz_model.quiz = generate_quiz(db=db, quiz_id=quiz_model.quiz, view='private')

    return quiz_results


# get quiz submissions by id
@router.get(
    '/submission/{submission_id}',
    status_code=status.HTTP_200_OK,
    response_model=QuizResultResponse
)
async def get_all_quiz_submissions(submission_id : int, user : user_dependency, db : db_dependency):

    quiz_result = db.query(QuizResult).filter((QuizResult.user == user) & (QuizResult.id == submission_id)).first()


    if quiz_result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'no submission found by id {submission_id}'
        )

    quiz_result.quiz = generate_quiz(db=db, quiz_id=quiz_result.quiz, view='private').model_dump()
    return quiz_result
# Built-in trail quizzes present these questions in a fixed order in the storefront.
TRAIL_QUIZ_KEYS = {
    "antioxidant-garden": (1, 1, 0),
    "aromatic-garden": (2, 1, 2),
    "ancient-garden": (0, 1, 0),
    "therapeutic-herbs": (2, 1, 0),
}


class TrailQuizSubmission(BaseModel):
    attempt_id: UUID
    garden: str
    answers: list[int] = Field(min_length=3, max_length=3)


class TrailQuizRecord(BaseModel):
    model_config = {"from_attributes": True}

    attempt_id: UUID
    garden: str
    score: int
    submitted_at: datetime


@router.post("/trail/attempts", response_model=TrailQuizRecord)
def record_trail_quiz(submission: TrailQuizSubmission, db: db_dependency, user: user_dependency, tasks: BackgroundTasks):
    key = TRAIL_QUIZ_KEYS.get(submission.garden)
    if key is None or any(answer not in (0, 1, 2) for answer in submission.answers):
        raise HTTPException(status_code=400, detail="Choose a valid trail and answer for each question.")

    attempt_id = str(submission.attempt_id)
    created = db.execute(
        insert(TrailQuizAttempt).values(
            user=user, attempt_id=attempt_id, garden=submission.garden,
            answers=submission.answers,
            score=sum(answer == expected for answer, expected in zip(submission.answers, key)),
            submitted_at=datetime.now(UTC_TIMEZONE),
        ).on_conflict_do_nothing(index_elements=["user", "attempt_id"])
        .returning(TrailQuizAttempt.attempt_id)
    ).scalar_one_or_none()
    db.commit()
    record = db.get(TrailQuizAttempt, (user, attempt_id))
    if record.garden != submission.garden or record.answers != submission.answers:
        raise HTTPException(status_code=409, detail="This attempt was already saved with different answers.")
    response = TrailQuizRecord.model_validate(record)
    if created is not None and email_configuration() is not None:
        try:
            recipient = db.query(Users.email).filter(Users.id == user).scalar()
        except SQLAlchemyError:
            logging.getLogger(__name__).warning("Could not look up the quiz email recipient.")
            return response
        if recipient:
            queue_email(tasks, "quiz", recipient, garden=response.garden, score=response.score)
    return response


@router.get("/trail/attempts", response_model=list[TrailQuizRecord])
def get_trail_quiz_history(db: db_dependency, user: user_dependency):
    return (
        db.query(TrailQuizAttempt).filter(TrailQuizAttempt.user == user)
        .order_by(TrailQuizAttempt.submitted_at.desc()).limit(50).all()
    )
