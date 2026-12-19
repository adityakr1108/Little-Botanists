from fastapi import APIRouter, Depends, status, HTTPException
from ..public_cache import cache_public, gallery_revision, mark_gallery_changed, read_public
from pydantic import BaseModel, constr, HttpUrl, Field, model_validator
from ..models import Plants
from .users import db_dependency, user_dependency, UTC_TIMEZONE
import re
import unicodedata
from typing import List, Optional
from datetime import datetime


router = APIRouter(
    prefix = '/plants',
    tags = ['plants']
)



def create_slug(name):
    # Convert to lowercase
    name = name.lower()

    # Normalize the string (to handle unicode characters)
    name = unicodedata.normalize('NFKD', name)

    # Replace spaces and undesired characters with hyphens
    name = re.sub(r'[^\w\s-]', '', name)

    # Replace whitespace with hyphens
    name = re.sub(r'[\s]+', '-', name)

    # Remove any leading or trailing hyphens
    name = name.strip('-')

    return name


# List of states in India
REGIONS_OF_INDIA = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Jammu", "Kashmir",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Lakshadweep",
    "Delhi",
    "Puducherry",
    "Jammu and Kashmir",
    "Ladakh"
]


class PlantBase(BaseModel):
    name: str
    description: str
    plant_type: str
    region: List[str]
    diseases_treated: List[str]
    scientific_name : str
    # image: Optional[HttpUrl] = Field(default=None)


    @model_validator(mode='after')
    def check_region(self):
        """Email validator"""
        for region in self.region:
            if region not in REGIONS_OF_INDIA:
                raise ValueError(
                    "Invalid region, enter only states of India in title case."
                )

        return self



class PlantCreate(PlantBase):
    pass



class PlantInDB(PlantCreate):
    id: int
    slug : str
    added_at : datetime

    class Config:
        from_attributes = True






# create plant route
@router.post(
    '/create',
    status_code=status.HTTP_201_CREATED,
    response_model=PlantInDB
)
async def create_plant(db : db_dependency, user : user_dependency, plant_request : PlantCreate):

    slug = create_slug(plant_request.name)

    # check if plant already exists
    plant = db.query(Plants).filter(Plants.slug == slug).first()

    if plant:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="plant already exists"
        )


    plant_model = Plants(
        name=plant_request.name,
        description=plant_request.description,
        plant_type=plant_request.plant_type,
        region=plant_request.region,
        diseases_treated=plant_request.diseases_treated,
        scientific_name= plant_request.scientific_name,
        slug=slug,
        added_at=datetime.now(UTC_TIMEZONE)
    )

    db.add(plant_model)
    db.commit()
    await mark_gallery_changed()
    db.refresh(plant_model)


    return PlantInDB.model_validate(plant_model)


# get plant with slug / id
@router.get(
    '/all',
    status_code=status.HTTP_200_OK,
    response_model=List[PlantInDB]
    )
async def get_plant_with_slug_or_id(db : db_dependency, skip : int = 0, limit : int = 10):


    key = None
    if 0 <= skip <= 2000 and limit in (10, 100):
        revision = await gallery_revision()
        key = f"plants:{revision}:{skip}:{limit}"
    cached = await read_public(key)
    if cached is not None:
        return cached
    plants = db.query(Plants).order_by(Plants.id).offset(skip).limit(limit).all()
    return await cache_public(key, [PlantInDB.model_validate(plant) for plant in plants])


# get plant with slug / id
@router.get(
    '/{slug_or_id}',
    status_code=status.HTTP_200_OK,
    response_model=PlantInDB
    )
async def get_plant_with_slug_or_id(user: user_dependency, db : db_dependency, slug_or_id : str):

    # try checking with id
    try:
        plant = db.query(Plants).filter(Plants.id == int(slug_or_id)).first()
    except:
        # check with slug
        plant = db.query(Plants).filter(Plants.slug == slug_or_id).first()


    if plant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="plant not found"
        )


    return PlantInDB.model_validate(plant)

