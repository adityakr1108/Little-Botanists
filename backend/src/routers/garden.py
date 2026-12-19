from fastapi import APIRouter, status, HTTPException
from pydantic import BaseModel, Field
from .users import user_dependency, UTC_TIMEZONE, db_dependency
from .plants import create_slug, PlantInDB
from ..models import Garden, GardenPlantation, Plants, GardenObjects
from ..public_cache import cache_public, read_public
from typing import List



router = APIRouter(
    prefix='/garden',
    tags=["3d-garden"]
)



class PlantInGardenCreate(BaseModel):
    model : str
    x : float
    y : float
    z : float
    scale_x : float
    scale_y : float
    scale_z : float


class ObjectInGardenCreate(PlantInGardenCreate):
    pass


class ObjectInGarden(ObjectInGardenCreate):
    id : int


class PlantInGarden(PlantInGardenCreate):
    id : int

    class Config:
        from_attributes = True


class PlantationFullData(PlantInGarden):
    data : PlantInDB



class GardenCreateRequest(BaseModel):
    title : str = Field(max_length=20)
    description : str = Field(max_length=100)
    banner : str
    texture : str
    plantation_ids : list[int]
    object_ids : list[int]




class GardenResponse(GardenCreateRequest):
    id : int
    slug : str


    class Config:
        from_attributes = True



class GardenFullResponse(BaseModel):
    id : int
    slug : str
    title : str = Field(max_length=20)
    description : str = Field(max_length=100)
    banner : str
    texture : str
    plants : List[PlantationFullData]
    objects : List[ObjectInGarden]


# List all gardens – must be before GET /{slug} so "/all" is not matched as slug
@router.get('/all', status_code=status.HTTP_200_OK, response_model=List[GardenResponse])
async def get_all_gardens(db : db_dependency):
    key = "garden-list"
    cached = await read_public(key)
    if cached is not None:
        return cached
    gardens = db.query(Garden).filter(Garden.is_locked.is_not(True)).all()
    return await cache_public(key, [GardenResponse.model_validate(garden) for garden in gardens])


# route to add plant
@router.post('/plantation', status_code=status.HTTP_201_CREATED, response_model=PlantInGarden)
async def add_plant(user: user_dependency, db : db_dependency, plant_details : PlantInGardenCreate):

    # validate model
    plant = db.query(Plants).filter(Plants.slug == plant_details.model).first()

    if plant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'plant with {plant_details.model} not found'
        )


    plant = GardenPlantation(
        model=plant_details.model,
        x=plant_details.x,
        y=plant_details.y,
        z=plant_details.z,
        scale_x=plant_details.scale_x,
        scale_y=plant_details.scale_y,
        scale_z=plant_details.scale_z
    )

    db.add(plant)
    db.commit()

    db.refresh(plant)

    return PlantInGarden.model_validate(plant)



# get plant with slug / id
@router.get(
    '/plantation/all',
    status_code=status.HTTP_200_OK,
    response_model=List[PlantInGarden]
    )
async def get_all_plants(user: user_dependency, db : db_dependency, skip : int = 0, limit : int = 10):


    plants = db.query(GardenPlantation).offset(skip).limit(limit)

    return plants


# get planted plant
@router.get('/plantation/{plantation_id}', status_code=status.HTTP_200_OK, response_model=PlantInGarden)
async def get_plantation(user: user_dependency, plantation_id : int, db : db_dependency):

    plant = db.query(GardenPlantation).filter(GardenPlantation.id == plantation_id).first()


    if not plant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='plant with slug not found'
        )

    return PlantInGarden.model_validate(plant)



# route to add object
@router.post('/object', status_code=status.HTTP_201_CREATED, response_model=ObjectInGarden)
async def add_object(user: user_dependency, db : db_dependency, plant_details : PlantInGardenCreate):


    object_model = GardenObjects(
        model=plant_details.model,
        x=plant_details.x,
        y=plant_details.y,
        z=plant_details.z,
        scale_x=plant_details.scale_x,
        scale_y=plant_details.scale_y,
        scale_z=plant_details.scale_z
    )

    db.add(object_model)
    db.commit()

    db.refresh(object_model)

    return PlantInGarden.model_validate(object_model)



# get all objects
@router.get(
    '/object/all',
    status_code=status.HTTP_200_OK,
    response_model=List[ObjectInGarden]
    )
async def get_all_objects(user: user_dependency, db : db_dependency, skip : int = 0, limit : int = 10):


    objects = db.query(GardenObjects).offset(skip).limit(limit)

    return objects


# get object with id
@router.get('/object/{object_id}', status_code=status.HTTP_200_OK, response_model=ObjectInGarden)
async def get_object_by_id(user: user_dependency, object_id : int, db : db_dependency):

    object_model = db.query(GardenObjects).filter(GardenObjects.id == object_id).first()


    if not object_model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='object with id not found'
        )

    return ObjectInGarden.model_validate(object_model)



# route to create garden
@router.post('/create', status_code=status.HTTP_201_CREATED, response_model=GardenResponse)
async def create_garden(db : db_dependency, user : user_dependency, garden_details : GardenCreateRequest):

    if len(garden_details.plantation_ids) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='pass atleast one plantation ids'
        )


    slug = create_slug(garden_details.title)

    # check duplicate garden
    garden = db.query(Garden).filter(Garden.slug == slug).first()


    if garden:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='garden already exists with given title'
        )

    # validate plantation ids
    for plantation_id in garden_details.plantation_ids:
        plantation = db.query(GardenPlantation).filter(GardenPlantation.id == plantation_id).first()

        if plantation is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f'plantation not found with id {plantation_id}'
            )


    # validate object ids
    for object_id in garden_details.object_ids:
        object_model = db.query(GardenObjects).filter(GardenObjects.id == object_id).first()

        if object_model is None:
            raise HTTPException(
                detail=f'object with id {object_id} not found',
                status_code=status.HTTP_404_NOT_FOUND,
            )

    # add garden in db
    garden = Garden(
        title=garden_details.title,
        slug=slug,
        description=garden_details.description,
        banner=garden_details.banner,
        texture=garden_details.texture,
        plantation_ids=garden_details.plantation_ids,
        object_ids=garden_details.object_ids
    )


    db.add(garden)
    db.commit()

    db.refresh(garden)

    return GardenResponse.model_validate(garden)



# get garden with slug
@router.get('/{slug}', status_code=status.HTTP_200_OK, response_model=GardenFullResponse)
async def get_garden_with_slug(slug : str, db : db_dependency):

    key = f"garden:{slug}" if len(slug) <= 100 else None
    cached = await read_public(key)
    if cached is not None:
        return cached
    garden = db.query(Garden).filter(Garden.slug == slug, Garden.is_locked.is_not(True)).first()


    if garden is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'garden with {slug} not found'
        )

    plantation_ids = garden.plantation_ids or []
    placements = {
        row.id: row for row in
        db.query(GardenPlantation).filter(GardenPlantation.id.in_(plantation_ids)).all()
    } if plantation_ids else {}
    plant_slugs = {row.model for row in placements.values()}
    plants_by_slug = {
        row.slug: row for row in db.query(Plants).filter(Plants.slug.in_(plant_slugs)).all()
    } if plant_slugs else {}
    plantations = []

    for plantation_id in plantation_ids:
        plantation_data = placements.get(plantation_id)
        if plantation_data is None:
            continue
        plant_data = plants_by_slug.get(plantation_data.model)
        if plant_data is None:
            continue

        plantation_full_data = PlantationFullData(
            id=plantation_data.id,
            model=plantation_data.model,
            x=plantation_data.x,
            y=plantation_data.y,
            z=plantation_data.z,
            scale_x=plantation_data.scale_x,
            scale_y=plantation_data.scale_y,
            scale_z=plantation_data.scale_z,
            data=PlantInDB(
                id=plant_data.id,
                slug=plant_data.slug,
                name=plant_data.name,
                description=plant_data.description,
                region=plant_data.region,
                plant_type=plant_data.plant_type,
                scientific_name=plant_data.scientific_name,
                diseases_treated=plant_data.diseases_treated,
                added_at=plant_data.added_at
            )
        )

        plantations.append(plantation_full_data)


    objects = []

    object_ids = garden.object_ids or []
    objects_by_id = {
        row.id: row for row in db.query(GardenObjects).filter(GardenObjects.id.in_(object_ids)).all()
    } if object_ids else {}
    for object_id in object_ids:
        object_model = objects_by_id.get(object_id)

        if object_model is None:
            continue

        objects.append(
            ObjectInGarden(
                id=object_model.id,
                model=object_model.model,
                x=object_model.x,
                y=object_model.y,
                z=object_model.z,
                scale_x=object_model.scale_x,
                scale_y=object_model.scale_y,
                scale_z=object_model.scale_z
            )
        )

    response = GardenFullResponse(
        id = garden.id,
        slug = garden.slug,
        title=garden.title,
        texture=garden.texture,
        description=garden.description,
        banner=garden.banner,
        plants=plantations,
        objects=objects
    )
    return await cache_public(key, response)
