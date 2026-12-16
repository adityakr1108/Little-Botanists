--
-- PostgreSQL database dump
--

-- Dumped from database version 14.13 (Ubuntu 14.13-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.13 (Ubuntu 14.13-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: garden; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.garden (
    id integer NOT NULL,
    slug character varying NOT NULL,
    title character varying,
    description character varying,
    texture character varying,
    banner character varying,
    is_locked boolean,
    plantation_ids integer[] NOT NULL,
    object_ids integer[]
);



--
-- Name: garden_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.garden_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: garden_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.garden_id_seq OWNED BY public.garden.id;


--
-- Name: garden_objects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.garden_objects (
    id integer NOT NULL,
    model character varying NOT NULL,
    x double precision NOT NULL,
    y double precision NOT NULL,
    z double precision NOT NULL,
    scale_x double precision NOT NULL,
    scale_y double precision NOT NULL,
    scale_z double precision NOT NULL
);



--
-- Name: garden_objects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.garden_objects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: garden_objects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.garden_objects_id_seq OWNED BY public.garden_objects.id;


--
-- Name: garden_plant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.garden_plant (
    id integer NOT NULL,
    model character varying NOT NULL,
    x double precision NOT NULL,
    y double precision NOT NULL,
    z double precision NOT NULL,
    scale_x double precision NOT NULL,
    scale_y double precision NOT NULL,
    scale_z double precision NOT NULL
);



--
-- Name: garden_plant_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.garden_plant_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: garden_plant_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.garden_plant_id_seq OWNED BY public.garden_plant.id;


--
-- Name: plants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.plants (
    id integer NOT NULL,
    name character varying NOT NULL,
    description character varying NOT NULL,
    plant_type character varying NOT NULL,
    image character varying,
    region character varying[] NOT NULL,
    diseases_treated character varying[] NOT NULL,
    slug character varying NOT NULL,
    added_at timestamp without time zone NOT NULL,
    scientific_name character varying
);



--
-- Name: plants_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.plants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: plants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.plants_id_seq OWNED BY public.plants.id;


--
-- Name: questions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questions (
    id integer NOT NULL,
    title character varying NOT NULL,
    image character varying,
    option_a character varying NOT NULL,
    option_b character varying NOT NULL,
    option_c character varying NOT NULL,
    option_d character varying NOT NULL,
    category character varying NOT NULL,
    correct_option character varying NOT NULL
);



--
-- Name: questions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.questions_id_seq OWNED BY public.questions.id;


--
-- Name: quiz; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quiz (
    id integer NOT NULL,
    title character varying NOT NULL,
    description character varying,
    image character varying,
    category character varying,
    questions integer[]
);



--
-- Name: quiz_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quiz_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: quiz_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quiz_id_seq OWNED BY public.quiz.id;


--
-- Name: quiz_result; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quiz_result (
    id integer NOT NULL,
    quiz integer,
    "user" integer,
    answers integer[] NOT NULL,
    score integer NOT NULL
);



--
-- Name: quiz_result_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quiz_result_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: quiz_result_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quiz_result_id_seq OWNED BY public.quiz_result.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying NOT NULL,
    hashed_password character varying NOT NULL,
    created_at timestamp without time zone NOT NULL,
    first_name character varying,
    last_name character varying
);



--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: garden id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden ALTER COLUMN id SET DEFAULT nextval('public.garden_id_seq'::regclass);


--
-- Name: garden_objects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden_objects ALTER COLUMN id SET DEFAULT nextval('public.garden_objects_id_seq'::regclass);


--
-- Name: garden_plant id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden_plant ALTER COLUMN id SET DEFAULT nextval('public.garden_plant_id_seq'::regclass);


--
-- Name: plants id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.plants ALTER COLUMN id SET DEFAULT nextval('public.plants_id_seq'::regclass);


--
-- Name: questions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questions ALTER COLUMN id SET DEFAULT nextval('public.questions_id_seq'::regclass);


--
-- Name: quiz id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz ALTER COLUMN id SET DEFAULT nextval('public.quiz_id_seq'::regclass);


--
-- Name: quiz_result id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz_result ALTER COLUMN id SET DEFAULT nextval('public.quiz_result_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: garden; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.garden (id, slug, title, description, texture, banner, is_locked, plantation_ids, object_ids) FROM stdin;
3	antioxidant-garden	Antioxidant Garden	These t neutralize free radicals, protecting cells from damage and promoting overall well-being	rooitou_park	string	f	{6,7,8,9,10}	{4,5}
2	aromatic-garden	Aromatic Garden	Aromatic plants have medicinal values which helps in improving sense organs of human body	limpopo_golf_course	string	f	{1,2,3,4,5}	{1,2,3}
4	ancient-garden	Ancient Garden	used for centuries for their healing properties and continue to inspire modern medical research. 	garden	string	f	{11,12,13,14,15}	{}
5	therapeutic-herbs	Therapeutic Herbs	offer natural healing properties used in traditional and modern medicine 	overcast_soil	string	f	{16,17,18,19,20}	{}
\.


--
-- Data for Name: garden_objects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.garden_objects (id, model, x, y, z, scale_x, scale_y, scale_z) FROM stdin;
1	plant_pot	0	-3	0	4	4	4
2	plant_pot	-20	-3	0	4	4	4
4	plant_pot	18	-3	-18	4	4	4
5	plant_pot	18	-3	0	4	4	4
3	vannades_4_points_400000	12	-3.2	-18	4	1	2
\.


--
-- Data for Name: garden_plant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.garden_plant (id, model, x, y, z, scale_x, scale_y, scale_z) FROM stdin;
1	jasmine	0	-2	0	3	3	3
3	orchid	-20	-2	0	0.8	0.8	0.8
4	lavender	-18	-3	-18	3	3	3
5	rhubarb	20	-1.2	0	0.2	0.2	0.2
6	ficus_bonsai	0	1	0	8	8	8
7	hibiscus	18	0	-18	0.5	0.5	0.5
8	ficus_ginseng	-18	-3	-18	1	1	1
9	moringa	18	-3	0	0.01	0.01	0.01
10	cactus	-18	-3	0	0.3	0.3	0.3
11	neem	3	-4	1	0.0065	0.0065	0.0065
12	dandelion	17	0	0	0.002	0.002	0.002
13	willow	20	-3	-20	1	1	1
14	hawthorn	-16	-2	0	0.15	0.15	0.15
15	african_olive	-20	6.5	-20	1	1	1
16	tulsi	0	0	0	4	4	4
17	aloe-vera	-16	-3	0.5	9	9	9
18	echinacea	16	-3	0	8	8	8
19	rosemary	20	-3	-20	4	4	4
20	dock-brookmint	-15	-2.5	-16	0.6	0.6	0.6
2	lotus	15	0	-18	1	1	1
\.


--
-- Data for Name: plants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.plants (id, name, description, plant_type, image, region, diseases_treated, slug, added_at, scientific_name) FROM stdin;
2	Tulsi	Tulsi, also known as Holy Basil, is a sacred plant in Hinduism and is renowned for its medicinal properties. It is used in various traditional remedies and is believed to offer multiple health benefits.	Herb	\N	{"Andhra Pradesh","Arunachal Pradesh",Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,"Himachal Pradesh",Jharkhand,Karnataka,Kerala,"Madhya Pradesh",Maharashtra,Manipur,Meghalaya,Uttarakhand,"West Bengal"}	{"Respiratory disorders","Digestive issues","Stress and anxiety","Skin problems",Fever,"Cough and cold"}	tulsi	2024-09-04 23:13:39.132534	Ocimum sanctum
83	ficus_bonsai	Ficus bonsai is a popular indoor bonsai tree known for its distinctive aerial roots and easy adaptability to indoor environments. It is favored for its resilience and ability to thrive with minimal care.	Evergreen	\N	{Assam,Meghalaya}	{"Digestive issues","Respiratory ailments","Skin conditions"}	ficus_bonsai	2024-09-17 18:41:41.435892	Ficus retusa
87	african_olive	The African Olive is an evergreen tree native to parts of Africa and the Middle East. It can grow up to 15 meters tall and is known for its resilience in a variety of environments, from forests to arid regions. The fruit it bears is similar to the Mediterranean olive, though typically smaller and less flavorful.	Evergreen Tree	\N	{Jammu,Kashmir}	{Malaria,Hypertension,Diabetes,Fever,"Respiratory Issues"}	african_olive	2024-09-17 21:07:14.535362	Olea europaea subsp. cuspidata
70	Ficus Bonsai	A category of small trees and shrubs used in bonsai art, with a variety of species.	Tree	\N	{Uttarakhand}	{}	ficus-bonsai	2024-09-17 09:13:58.743813	Ficus microcarpa
71	Ginger Root	A rhizome with a pungent flavor, widely used in cooking and herbal remedies.	Rhizome	\N	{Kerala}	{"Digestive issues",Inflammation}	ginger-root	2024-09-17 09:14:19.621477	Zingiber officinale
72	Hibiscus	A flowering plant with large, colorful flowers, often used in herbal teas and supplements.	Flower	\N	{"Andhra Pradesh","Tamil Nadu",Telangana}	{Hypertension,"Digestive issues"}	hibiscus	2024-09-17 09:23:56.148795	Hibiscus rosa-sinensis
73	Jasmine	A fragrant flowering plant known for its aromatic flowers, used in aromatherapy and cosmetics.	Flower	\N	{"Tamil Nadu",Karnataka,"Uttar Pradesh"}	{}	jasmine	2024-09-17 09:25:58.842113	Jasminum officinale
74	Hawthorn	A shrub or small tree with thorny branches and white or pink flowers, known for its use in heart health.	Shrub/Tree	\N	{Kashmir}	{"Heart health","Circulatory problems"}	hawthorn	2024-09-17 09:26:18.059456	Crataegus monogyna
75	Lavender	An aromatic herb with purple flowers, valued for its calming and soothing properties.	Herb	\N	{Jammu,Kashmir}	{Anxiety,Insomnia}	lavender	2024-09-17 09:27:32.401587	Lavandula angustifolia
76	Moringa	A plant known for its nutrient-rich leaves, used in food and supplements.	Tree	\N	{Meghalaya,Mizoram,Nagaland}	{"Nutritional supplement",Anti-inflammatory}	moringa	2024-09-17 09:31:57.420784	Moringa oleifera
77	Mugwort	A herb with a strong aroma, used in various traditional remedies and culinary applications.	Herb	\N	{Nagaland}	{"Digestive issues"}	mugwort	2024-09-17 09:32:56.518132	Artemisia vulgaris
78	Orchid	A diverse family of flowering plants known for their intricate and colorful flowers, used primarily for ornamental purposes.	Flower	\N	{"West Bengal",Sikkim}	{}	orchid	2024-09-17 09:35:05.129308	Orchidaceae
79	Rosemary	An aromatic herb with needle-like leaves and a pine-like fragrance, used in cooking and herbal remedies.	Herb	\N	{"Tamil Nadu"}	{"Memory enhancement","Digestive issues"}	rosemary	2024-09-17 09:35:50.584766	Salvia rosmarinus
80	Willow	A tree or shrub with narrow leaves and flexible branches, known for its bark's medicinal properties.	Tree/Shrub	\N	{Kashmir,Ladakh}	{"Pain relief","Various ailments"}	willow	2024-09-17 09:36:40.15287	Salix
81	Rhubarb	A plant with large, edible stalks used in pies and jams, with a tart flavor.	Vegetable	\N	{Sikkim}	{}	rhubarb	2024-09-17 09:37:38.309166	Rheum rhabarbarum
82	Thyme	An aromatic herb with small, pungent leaves, used in cooking and as a medicinal herb.	Herb	\N	{Uttarakhand}	{"Respiratory issues","Digestive problems"}	thyme	2024-09-17 09:49:29.000164	Thymus vulgaris
84	fiscus_ginseng	Ficus Ginseng is a popular ornamental bonsai tree known for its thick, bulbous roots and shiny, oval-shaped leaves. It is a member of the fig family and is commonly used as a houseplant due to its tolerance for indoor conditions.	Bonsai/Ornamental	\N	{Mizoram,Nagaland}	{Cough,"Digestive disorders","Respiratory problems"}	fiscus_ginseng	2024-09-17 18:45:27.344332	Ficus microcarpa
22	Manjistha	A perennial herb known for its blood-purifying properties, commonly used to treat skin conditions and improve liver health.	Herb	\N	{Kerala,Karnataka,Maharashtra,"Tamil Nadu"}	{"Skin diseases","Liver disorders",Inflammation,"Joint pain"}	manjistha	2024-09-05 19:42:41.588306	Rubia cordifolia
23	Vidanga	A medicinal plant used in Ayurveda for its anthelmintic properties, particularly in treating intestinal worms.	Herb	\N	{Karnataka,"Madhya Pradesh",Maharashtra,"Tamil Nadu"}	{"Intestinal worms","Digestive disorders",Obesity,"Skin conditions"}	vidanga	2024-09-05 19:43:13.155339	Embelia ribes
85	ficus_ginseng	Ficus Ginseng is a popular ornamental bonsai tree known for its thick, bulbous roots and shiny, oval-shaped leaves. It is a member of the fig family and is commonly used as a houseplant due to its tolerance for indoor conditions.	Bonsai/Ornamental	\N	{Mizoram,Nagaland}	{Cough,"Digestive disorders","Respiratory problems"}	ficus_ginseng	2024-09-17 18:48:26.963908	Ficus microcarpa
48	Methi (Fenugreek)	A herb known for its medicinal properties, especially in improving digestion, lowering blood sugar, and enhancing lactation.	Herb	\N	{Punjab,Haryana,Gujarat,Maharashtra}	{Diabetes,Indigestion,"Lactation issues",Inflammation}	methi-fenugreek	2024-09-05 19:50:32.164622	Trigonella foenum-graecum\n
49	Psyllium	A plant whose seeds are used as a natural laxative and to support digestive health.	Herb	\N	{"Madhya Pradesh",Rajasthan,Gujarat,Haryana}	{Constipation,Diarrhea,"High cholesterol","Digestive disorders"}	psyllium	2024-09-05 19:50:45.918375	Plantago ovata
50	Coriander	An herb used in traditional medicine to treat digestive issues, skin problems, and to enhance flavor in culinary dishes.	Herb	\N	{Maharashtra,Karnataka,Gujarat,Rajasthan}	{"Digestive issues","Skin conditions",Cold,Inflammation}	coriander	2024-09-05 19:50:55.843865	Coriandrum sativum
51	Curry Leaf	A fragrant herb used for culinary purposes and also valued for its digestive and antioxidant properties.	Shrub	\N	{Kerala,"Tamil Nadu",Karnataka,"Andhra Pradesh"}	{"Digestive disorders",Diabetes,"Skin issues","Hair health"}	curry-leaf	2024-09-05 19:51:07.337973	Murraya koenigii
52	Bitter Leaf	A plant with bitter-tasting leaves used to treat a variety of ailments including digestive issues and infections.	Herb	\N	{Maharashtra,Karnataka,"Tamil Nadu","Andhra Pradesh"}	{"Digestive disorders",Fever,Malaria,"Skin infections"}	bitter-leaf	2024-09-05 19:51:21.636124	Vernonia amygdalina
42	Jamun	A fruit-bearing tree valued for its role in managing blood sugar levels and improving digestive health.	Tree	\N	{Maharashtra,"Uttar Pradesh",Karnataka,Bihar}	{Diabetes,Indigestion,"Sore throat","Skin conditions"}	jamun	2024-09-05 19:47:07.724868	Syzygium cumini
43	Karela (Bitter Melon)	A vegetable widely used in traditional Indian medicine for its blood sugar-lowering and detoxifying properties.	Vegetable	\N	{Maharashtra,"Uttar Pradesh",Bihar,Gujarat}	{Diabetes,"Liver problems","Skin conditions","Digestive disorders"}	karela-bitter-melon	2024-09-05 19:47:23.317157	Momordica charantia
44	Triphala	A combination of three fruits (Amla, Bibhitaki, Haritaki) commonly used to treat digestive issues and improve overall health.	Herb	\N	{Kerala,"Tamil Nadu",Maharashtra,Odisha}	{Indigestion,Constipation,Detoxification,"Liver disorders"}	triphala	2024-09-05 19:47:29.051684	Terminalia chebula
45	Bakul	A flowering tree known for its fragrant flowers, used in traditional medicine to treat dental issues and ulcers.	Tree	\N	{Kerala,"Tamil Nadu",Karnataka,Maharashtra}	{"Dental issues",Ulcers,"Skin diseases","Respiratory issues"}	bakul	2024-09-05 19:47:57.568683	Mimusops eleng
46	Anantmool	A medicinal plant used in Ayurveda for purifying blood, treating skin diseases, and improving reproductive health.	Herb	\N	{"Tamil Nadu",Odisha,Karnataka,"West Bengal"}	{"Skin diseases","Reproductive issues","Digestive problems",Rheumatism}	anantmool	2024-09-05 19:48:15.089323	Hemidesmus indicus
47	Nagarmotha	A medicinal plant used to treat digestive disorders, improve skin health, and reduce fever.	Herb	\N	{"Uttar Pradesh",Bihar,"Madhya Pradesh","West Bengal"}	{Indigestion,"Skin diseases",Fever,Inflammation}	nagarmotha	2024-09-05 19:48:37.034539	Cyperus rotundus
61	Agarwood	A fragrant dark wood used in high-quality perfumes and incense, often burned for its aromatic properties.	Wood	\N	{Assam,"Arunachal Pradesh"}	{}	agarwood	2024-09-17 09:02:11.15601	Aquilaria malaccensis
62	Cinnamon Stick	A spice made from the inner bark of trees, used in cooking and baking, with medicinal uses including digestive aid and anti-inflammatory properties.	Spice	\N	{Kerala}	{"Digestive issues",Inflammation}	cinnamon-stick	2024-09-17 09:02:26.010645	Cinnamomum verum
63	Anise	A herbaceous plant with aromatic seeds used in various culinary and medicinal applications.	Herb	\N	{"Himachal Pradesh"}	{"Digestive issues"}	anise	2024-09-17 09:02:54.774295	Pimpinella anisum
64	Dandelion	A common herb with bright yellow flowers and toothed leaves, known for its medicinal benefits.	Herb	\N	{Uttarakhand,"Himachal Pradesh"}	{Diuretic,Detoxification}	dandelion	2024-09-17 09:03:10.347032	Taraxacum officinale
86	cactus	Cacti are succulent plants that store water in their thick, fleshy stems. They are known for their ability to thrive in arid environments and are often found in desert regions. Cacti have spines instead of leaves to minimize water loss.	Succulent	\N	{Rajasthan}	{Inflammation,"Stomach issues",Infections}	cactus	2024-09-17 18:50:41.815369	Cactaceae
3	Ashwagandha	A medicinal herb widely used in Ayurveda, known for its ability to reduce stress, boost energy levels, and improve concentration.	Herb	\N	{"Madhya Pradesh",Uttarakhand,Rajasthan,Haryana}	{Stress,Anxiety,Insomnia,Fatigue}	ashwagandha	2024-09-05 19:09:05.660834	Withania somnifera
4	Turmeric	A rhizomatous herbaceous plant valued for its anti-inflammatory and antioxidant properties. It's commonly used in both cooking and medicine.	Herbaceous	\N	{"Tamil Nadu",Odisha,"Andhra Pradesh",Karnataka}	{Inflammation,Arthritis,"Digestive disorders","Skin conditions"}	turmeric	2024-09-05 19:36:55.225499	Curcuma longa
5	Amalaki (Indian Gooseberry)	A fruit-bearing tree known for its rich vitamin C content and its role in boosting immunity and digestion.	Tree	\N	{"Uttar Pradesh",Maharashtra,"Tamil Nadu",Gujarat}	{"Digestive issues",Cold,Cough,"High cholesterol"}	amalaki-indian-gooseberry	2024-09-05 19:37:29.830004	Phyllanthus emblica
6	Shatavari	An adaptogenic herb used in Ayurveda, known for its rejuvenating properties, especially for the female reproductive system.	Herb	\N	{"Himachal Pradesh",Uttarakhand,Rajasthan,Kerala}	{"Hormonal imbalance",Infertility,"Digestive issues",Stress}	shatavari	2024-09-05 19:37:42.644174	Asparagus racemosus
7	Brahmi	A creeping herb used in traditional Indian medicine to enhance memory, reduce anxiety, and improve brain function.	Herb	\N	{Kerala,"Tamil Nadu","Uttar Pradesh","West Bengal"}	{"Memory loss",Anxiety,Insomnia,Epilepsy}	brahmi	2024-09-05 19:39:00.602478	Bacopa monnieri
8	Guduchi (Giloy)	A climbing shrub known for its powerful immune-boosting properties in Ayurveda, often used to treat fevers and infections.	Climber	\N	{Bihar,"Madhya Pradesh","Uttar Pradesh",Rajasthan}	{Fever,Infections,Diabetes,Arthritis}	guduchi-giloy	2024-09-05 19:39:11.921035	Tinospora cordifolia
66	Valerian	A herb with a strong odor, valued for its calming effects on the nervous system.	Herb	\N	{Uttarakhand,"Himachal Pradesh"}	{Anxiety,Insomnia}	valerian	2024-09-17 09:04:05.637471	 Valeriana officinalis
1	Neem	Neem is a tree in the mahogany family Meliaceae. It is native to the Indian subcontinent and most of the tropical and subtropical regions.	Tree	\N	{"Andhra Pradesh","Arunachal Pradesh",Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,"Himachal Pradesh",Jharkhand,Karnataka,Kerala,"Madhya Pradesh","Tamil Nadu",Telangana,Tripura,"Uttar Pradesh",Uttarakhand,"West Bengal"}	{"Skin infections",Malaria,Diabetes,"Gastrointestinal disorders","Dental disorders",Fever}	neem	2024-09-04 23:04:33.516898	Azadirachta indica
9	Bael (Wood Apple)	A fruit-bearing tree used in Ayurveda for treating digestive problems and improving liver function.	Tree	\N	{"Uttar Pradesh",Bihar,Odisha,"West Bengal"}	{Diarrhea,Constipation,Indigestion,"Liver disorders"}	bael-wood-apple	2024-09-05 19:39:25.897548	Aegle marmelos
10	Sarpagandha	A medicinal plant used in traditional Indian medicine to treat high blood pressure and mental disorders.	Herb	\N	{Kerala,"Tamil Nadu",Assam,"West Bengal"}	{Hypertension,"Mental disorders",Insomnia,Anxiety}	sarpagandha	2024-09-05 19:39:44.997584	Rauvolfia serpentina
11	Moringa (Drumstick Tree)	A fast-growing tree with highly nutritious leaves, known for its benefits in improving overall health and reducing inflammation.	Tree	\N	{"Tamil Nadu",Karnataka,"Andhra Pradesh",Maharashtra}	{Inflammation,Anemia,Malnutrition,Diabetes}	moringa-drumstick-tree	2024-09-05 19:40:37.137632	Moringa oleifera)
12	Guggul	A resin from a small thorny tree, commonly used in Ayurveda to reduce cholesterol and support joint health.	Shrub	\N	{Rajasthan,Gujarat,"Madhya Pradesh"}	{"High cholesterol",Arthritis,Obesity,Inflammation}	guggul	2024-09-05 19:40:45.938931	Commiphora wightii
13	Haritaki	A fruit used in traditional Indian medicine for its detoxifying effects, aiding digestion, and improving overall health.	Tree	\N	{"Madhya Pradesh",Maharashtra,"West Bengal","Tamil Nadu"}	{"Digestive disorders",Cough,Asthma,"Skin diseases"}	haritaki	2024-09-05 19:41:04.225582	Terminalia chebula
14	Nagarmotha (Nut Grass)	A perennial herb commonly used in Ayurveda to treat digestive disorders and fever.	Perennial herb	\N	{Maharashtra,Karnataka,"Andhra Pradesh","West Bengal"}	{"Digestive disorders",Fever,"Skin conditions","Urinary disorders"}	nagarmotha-nut-grass	2024-09-05 19:41:14.399683	Cyperus rotundus
15	Punarnava	A flowering plant used in Ayurveda to treat kidney disorders, reduce swelling, and improve liver health.	Herb	\N	{"Uttar Pradesh",Bihar,Odisha,"Madhya Pradesh"}	{"Kidney disorders",Swelling,"Liver disorders","Urinary tract infections"}	punarnava	2024-09-05 19:41:21.83428	Boerhavia diffusa
16	Bhringraj	A medicinal herb used for its benefits in improving hair growth and treating skin diseases.	Herb	\N	{Kerala,Karnataka,Maharashtra,"Tamil Nadu"}	{"Hair loss",Dandruff,"Skin diseases","Liver disorders"}	bhringraj	2024-09-05 19:41:31.244758	Eclipta prostrata
17	Vijaysar	A tree used in traditional Indian medicine to control blood sugar levels and treat diabetes.	Tree	\N	{"Uttar Pradesh",Bihar,Maharashtra,"Tamil Nadu"}	{Diabetes,"High cholesterol",Obesity,"Digestive disorders"}	vijaysar	2024-09-05 19:41:50.273923	Pterocarpus marsupium
18	Palash	A tree known for its vibrant flowers and medicinal properties in treating urinary disorders and improving skin health.	Tree	\N	{Odisha,"West Bengal",Bihar,"Uttar Pradesh"}	{"Urinary disorders","Skin diseases","Digestive issues",Infections}	palash	2024-09-05 19:42:01.001784	Butea monosperma
19	Amla (Indian Gooseberry)	A fruit-bearing tree valued for its rich vitamin C content, boosting immunity, and improving digestion.	Tree	\N	{"Uttar Pradesh",Bihar,"Tamil Nadu",Maharashtra}	{Cold,Cough,"Digestive disorders","High cholesterol"}	amla-indian-gooseberry	2024-09-05 19:42:09.811365	Phyllanthus emblica
20	Shankhapushpi	A herb used in Ayurveda to enhance brain function, improve memory, and reduce anxiety.	Herb	\N	{Rajasthan,"Madhya Pradesh","Uttar Pradesh",Maharashtra}	{"Memory loss",Anxiety,Insomnia,Stress}	shankhapushpi	2024-09-05 19:42:18.096451	Convolvulus pluricaulis
21	Chitrak	A medicinal herb used in Ayurveda to improve digestion and treat skin diseases.	Herb	\N	{"Madhya Pradesh",Odisha,"Tamil Nadu",Karnataka}	{"Digestive issues","Skin diseases","Joint pain",Obesity}	chitrak	2024-09-05 19:42:36.933101	Plumbago zeylanica
53	Fennel	An herb used to treat digestive problems, improve appetite, and support respiratory health.	Herb	\N	{Gujarat,Maharashtra,Karnataka,Rajasthan}	{Indigestion,"Appetite loss","Respiratory issues","Menstrual disorders"}	fennel	2024-09-05 19:51:28.52249	Foeniculum vulgare
54	Yarrow	A flowering plant used traditionally to treat wounds, improve digestive health, and reduce inflammation.	Herb	\N	{Uttarakhand,"Himachal Pradesh","West Bengal",Sikkim}	{Wounds,Indigestion,Inflammation,Fever}	yarrow	2024-09-05 19:51:39.140124	Achillea millefolium
55	Pandanus	A tropical plant used for its aromatic leaves in cooking and traditional medicine for treating digestive problems.	Tree	\N	{Kerala,"Tamil Nadu",Karnataka,"Andhra Pradesh"}	{"Digestive issues","Respiratory problems",Fever,"Skin conditions"}	pandanus	2024-09-05 19:52:16.876463	Pandanus amaryllifolius
56	Aloe Vera	A succulent plant known for its soothing gel used to treat burns, skin conditions, and digestive issues.	Succulent	\N	{Maharashtra,Gujarat,Rajasthan,Kerala}	{Burns,"Skin conditions","Digestive problems",Wounds}	aloe-vera	2024-09-05 19:52:24.87858	Aloe barbadensis miller
57	Ajwain (Carom Seeds)	An herb used in cooking and traditional medicine to aid digestion, treat respiratory issues, and alleviate pain.	Herb	\N	{Gujarat,Rajasthan,Maharashtra,Haryana}	{Indigestion,Cough,Asthma,"Abdominal pain"}	ajwain-carom-seeds	2024-09-05 19:52:36.001559	Trachyspermum ammi
58	Lotus	A sacred plant with medicinal properties used to treat digestive disorders, skin conditions, and improve overall well-being.	Aquatic	\N	{Bihar,"Uttar Pradesh","West Bengal",Assam}	{"Digestive issues","Skin conditions","Respiratory problems",Inflammation}	lotus	2024-09-05 19:52:41.918365	Nelumbo nucifera
59	Mango Ginger	A root with a flavor similar to ginger, used to treat digestive disorders and respiratory issues.	Herb	\N	{Kerala,"Tamil Nadu",Karnataka,"Andhra Pradesh"}	{"Digestive problems",Cough,Colds,Inflammation}	mango-ginger	2024-09-05 19:52:50.387568	Curcuma amada
60	Noni	A tropical fruit known for its unique taste and numerous health benefits, including boosting the immune system and supporting digestive health.	Tree	\N	{Kerala,Karnataka,"Tamil Nadu"}	{"Immune system support","Digestive disorders",Inflammation,"Skin infections"}	noni	2024-09-05 19:59:10.162749	Morinda citrifolia
24	Gokshura (Tribulus)	A herb used in Ayurveda to treat urinary disorders, improve reproductive health, and enhance stamina.	Herb	\N	{Maharashtra,Karnataka,"Uttar Pradesh",Odisha}	{"Urinary disorders","Kidney stones",Impotence,"Low energy"}	gokshura-tribulus	2024-09-05 19:43:28.876762	Tribulus terrestris
25	Safed Musli	A herb valued for its rejuvenating properties and its role in improving sexual health and vitality.	Herb	\N	{"Madhya Pradesh","Uttar Pradesh",Odisha,Maharashtra}	{"Sexual disorders",Weakness,Infertility,Arthritis}	safed-musli	2024-09-05 19:43:35.08633	Chlorophytum borivilianum
26	Bhumi Amla	A medicinal herb commonly used in traditional Indian medicine for liver disorders and improving digestion.	Herb	\N	{Kerala,"Tamil Nadu",Maharashtra,Odisha}	{"Liver disorders",Jaundice,Indigestion,Hepatitis}	bhumi-amla	2024-09-05 19:43:41.092028	Phyllanthus niruri
27	Kalonji (Black Cumin)	A small flowering plant whose seeds are known for their medicinal properties, including boosting immunity and treating respiratory issues.	Herb	\N	{Punjab,Haryana,"Uttar Pradesh",Bihar}	{Asthma,Cough,Fever,Inflammation}	kalonji-black-cumin	2024-09-05 19:43:51.164082	Nigella sativa
28	Kaunch (Velvet Bean)	A climbing plant used in Ayurveda to improve reproductive health, increase muscle strength, and treat neurological disorders.	Climber	\N	{Maharashtra,Karnataka,"Tamil Nadu",Odisha}	{"Parkinson's disease","Male infertility","Muscle weakness",Depression}	kaunch-velvet-bean	2024-09-05 19:43:59.802315	Mucuna pruriens
29	Nirgundi	A medicinal shrub used in Ayurveda for pain relief, reducing inflammation, and treating respiratory conditions.	Shrub	\N	{"Madhya Pradesh",Odisha,"Tamil Nadu","Uttar Pradesh"}	{"Joint pain",Asthma,Cough,Inflammation}	nirgundi	2024-09-05 19:44:06.558503	Vitex negundo
30	Arjuna	A large tree whose bark is used in traditional medicine to improve heart health and treat cardiovascular diseases.	Tree	\N	{Maharashtra,Karnataka,"Tamil Nadu","West Bengal"}	{"Heart disease",Hypertension,"Chest pain",Cholesterol}	arjuna	2024-09-05 19:44:12.31424	Terminalia arjuna
31	Kalmegh	A medicinal herb used in Ayurveda to treat liver disorders, infections, and improve immune function.	Herb	\N	{Kerala,Karnataka,Maharashtra,"Tamil Nadu"}	{"Liver disorders",Fever,Infections,"Digestive disorders"}	kalmegh	2024-09-05 19:44:16.779279	Andrographis paniculata
32	Pipli (Long Pepper)	A flowering vine used in traditional Indian medicine to treat respiratory and digestive issues.	Climber	\N	{Kerala,"Tamil Nadu",Odisha,"West Bengal"}	{Asthma,Cough,Indigestion,Fever}	pipli-long-pepper	2024-09-05 19:44:22.470777	Piper longum
33	Satavari	A medicinal herb valued for its adaptogenic properties, especially used in women’s health for fertility and hormonal balance.	Herb	\N	{Karnataka,Kerala,Maharashtra,"West Bengal"}	{"Hormonal imbalance",Infertility,"Digestive issues",Stress}	satavari	2024-09-05 19:44:32.362113	Asparagus racemosus
34	Vasa (Malabar Nut)	A medicinal plant used in Ayurveda to treat respiratory issues like asthma and bronchitis.	Shrub	\N	{"Tamil Nadu",Kerala,Maharashtra,Odisha}	{Asthma,Bronchitis,Cough,"Respiratory infections"}	vasa-malabar-nut	2024-09-05 19:44:37.692013	Adhatoda vasica
35	Kachnar	A flowering tree known for its medicinal properties in treating thyroid disorders and improving digestion.	Tree	\N	{Uttarakhand,"Himachal Pradesh",Punjab,"West Bengal"}	{"Thyroid disorders",Ulcers,"Skin diseases","Digestive issues"}	kachnar	2024-09-05 19:44:43.409548	Bauhinia variegata
36	Hing (Asafoetida)	A gum resin used in traditional Indian medicine to treat digestive problems and respiratory conditions.	Herb	\N	{"Madhya Pradesh","Uttar Pradesh",Odisha,"West Bengal"}	{Indigestion,Asthma,Cough,Flatulence}	hing-asafoetida	2024-09-05 19:44:49.053286	Ferula assa-foetida
37	Patharchatta (Bryophyllum)	A succulent plant used in traditional Indian medicine to treat kidney stones and other urinary disorders.	Succulent	\N	{Kerala,"Tamil Nadu",Maharashtra,Odisha}	{"Kidney stones","Urinary infections",Burns,"Skin conditions"}	patharchatta-bryophyllum	2024-09-05 19:45:10.214923	Bryophyllum pinnatum
38	Mandukaparni (Gotu Kola)	A creeping herb used to improve brain function, reduce anxiety, and heal wounds.	Herb	\N	{Karnataka,Kerala,"Tamil Nadu",Odisha}	{"Memory loss",Anxiety,"Wound healing",Depression}	mandukaparni-gotu-kola	2024-09-05 19:45:18.35512	Centella asiatica
39	Ashoka	A medicinal tree used in Ayurveda to treat gynecological disorders and improve skin health.	Tree	\N	{Kerala,"Tamil Nadu",Maharashtra,Odisha}	{"Menstrual disorders","Skin diseases","Joint pain","Digestive issues"}	ashoka	2024-09-05 19:45:23.820617	Saraca asoca
40	Bakuchi (Psoralea)	A medicinal herb used for treating skin conditions like vitiligo and psoriasis.	Herb	\N	{Maharashtra,Karnataka,"Tamil Nadu","Uttar Pradesh"}	{Vitiligo,Psoriasis,Leprosy,"Skin infections"}	bakuchi-psoralea	2024-09-05 19:45:45.832528	Psoralea corylifolia
41	Vacha	A medicinal herb used in Ayurveda to enhance brain function, promote voice clarity, and treat digestive issues.	Herb	\N	{Kerala,Karnataka,"West Bengal","Tamil Nadu"}	{"Memory loss","Speech disorders",Indigestion,"Mental fatigue"}	vacha	2024-09-05 19:46:57.996315	Acorus calamus
65	Dock (Brookmint)	Dock has broad leaves and a sour taste, while brookmint has aromatic leaves used in traditional remedies.	Herb	\N	{"West Bengal",Sikkim}	{Astringent,Diuretic}	dock-brookmint	2024-09-17 09:03:32.767388	 Mentha cervina
67	Echinacea	A flowering plant with purple coneflowers, used in herbal medicine for its immune-enhancing properties.	Herb	\N	{Meghalaya}	{Colds,Infections}	echinacea	2024-09-17 09:04:54.6837	 Echinacea purpurea
68	Fennel Seed	Seeds with a sweet, licorice-like flavor, used in cooking and herbal remedies.	Seed	\N	{Gujarat,Rajasthan,Punjab}	{"Digestive health","Respiratory issues"}	fennel-seed	2024-09-17 09:05:08.814476	Foeniculum vulgare
69	Ficus Ginseng	A small tree with thick, gnarled roots and glossy leaves, often used in bonsai cultivation.	Tree	\N	{Assam}	{}	ficus-ginseng	2024-09-17 09:06:08.519005	 Ficus retusa
\.


--
-- Data for Name: questions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questions (id, title, image, option_a, option_b, option_c, option_d, category, correct_option) FROM stdin;
1	Which of the following plants is primarily used to treat skin infections?	\N	Ashwagandha	Neem	Shatavari	Brahmi	Medicinal	Neem
2	What plant is commonly used to manage high cholesterol?	\N	Bhringraj	Guduchi	Guggul	Palash	Medicinal	Guggul
3	Which plant is known for its effectiveness in treating stress and anxiety?	\N	Tulsi	Amalaki	Ashwagandha	Vidanga	Medicinal	Ashwagandha
4	To treat urinary disorders, which of the following is most commonly used?	\N	Gokshura	Shankhapushpi	Nirgundi	Manjistha	Medicinal	Gokshura
5	What plant is traditionally used to treat liver disorders?	\N	Kaunch	Bhumi Amla	Sarpagandha	Kalonji	Medicinal	Bhumi Amla
6	Which plant is effective for memory enhancement and cognitive function?	\N	Brahmi	Neem	Turmeric	Shatavari	Medicinal	Brahmi
7	To treat hair loss, which plant is traditionally used?	\N	Bhringraj	Amalaki	Guduchi	Shankhapushpi	Medicinal	Bhringraj
8	Which plant is commonly used in the treatment of respiratory issues?	\N	Tulsi	Haritaki	Vijaysar	Sarpagandha	Medicinal	Tulsi
9	What is the best medicinal plant for treating diabetes?	\N	Amalaki	Neem	Vijaysar	Nirgundi	Medicinal	Vijaysar
10	For managing hypertension, which of the following plants is widely recommended?	\N	Shankhapushpi	Gokshura	Sarpagandha	Chitrak	Medicinal	Sarpagandha
11	Which plant is used to treat joint pain?	\N	Nirgundi	Turmeric	Ashwagandha	Palash	Medicinal	Nirgundi
12	What plant is known for its role in treating inflammation?	\N	Manjistha	Guggul	Tulsi	Turmeric	Medicinal	Turmeric
13	For treating digestive issues, which plant would be used?	\N	Chitrak	Ashwagandha	Guduchi	Guggul	Medicinal	Chitrak
14	Which plant is beneficial in addressing male infertility and improving sexual health?	\N	Safed Musli	Shankhapushpi	Nagarmotha	Brahmi	Medicinal	Safed Musli
15	What medicinal plant is used to treat chronic fever and immune-related disorders?	\N	Guduchi	Turmeric	Brahmi	Neem	Medicinal	Guduchi
16	Neem is traditionally used to treat which of the following conditions?	\N	Heart disease	Skin infections	Joint pain	Liver disorders	Medicinal	Skin infections
17	What is the scientific name of Neem?	\N	Ocimum sanctum	Withania somnifera	Azadirachta indica	Phyllanthus emblica	Plant Image	Azadirachta indica
18	Tulsi (Holy Basil) is primarily used to address which of the following health issues?	\N	Arthritis	Respiratory disorders	Hair loss	High cholesterol	Medicinal	Respiratory disorders
19	Ashwagandha is commonly used in Ayurveda to treat which condition?	\N	Diabetes	Stress	Fever	Skin infections	Medicinal	Stress
20	Which plant's scientific name is Ocimum sanctum?	\N	Tulsi	Brahmi	Kalonji	Guduchi	Plant Image	Tulsi
21	Turmeric is widely known for its ability to treat which of the following?	\N	Inflammation	Anxiety	Memory loss	Kidney disorders	Medicinal	Inflammation
22	What is the scientific name of Ashwagandha?	\N	Terminalia arjuna	Withania somnifera	Convolvulus pluricaulis	Embelia ribes	Plant Image	Withania somnifera
23	Amalaki (Indian Gooseberry) helps in treating which of the following?	\N	Diabetes	Digestive issues	Arthritis	Insomnia	Medicinal	Digestive issues
24	Shatavari is mainly used to treat issues related to which of the following?	\N	Respiratory system	Female reproductive health	Skin conditions	Hair loss	Medicinal	Female reproductive health
25	Curcuma longa is the scientific name of which herb?	\N	Turmeric	Aloe Vera	Kalmegh	Methi	Plant Image	Turmeric
26	Brahmi is known for its benefits in treating which health problem?	\N	Diabetes	High blood pressure	Memory loss	Kidney stones	Medicinal	Memory loss
27	Guduchi (Giloy) is an Ayurvedic remedy for which condition?	\N	Heart disease	Fever	Hair loss	Respiratory disorders	Medicinal	Fever
28	Asparagus racemosus is the scientific name of which herb?	\N	Bhringraj	Shatavari	Guggul	Bakuchi	Plant Image	Shatavari
29	Guduchi (Giloy) is an Ayurvedic remedy for which condition?	\N	Heart disease	Fever	Hair loss	Respiratory disorders	Medicinal	Fever
30	What is the scientific name of Brahmi?	\N	Bacopa monnieri	Anantmool	Cyperus rotundus	Tinospora cordifolia	Plant Image	Bacopa monnieri
31	Bael (Wood Apple) is effective in treating which of the following issues?	\N	Constipation	Stress	High blood pressure	Hair growth	Medicinal	Constipation
32	Tinospora cordifolia is known as which plant?	\N	Nirgundi	Guduchi	Vacha	Pipli	Plant Image	Guduchi
33	Sarpagandha is commonly used to treat which of the following ailments?	\N	Hypertension	Inflammation	Diabetes	Digestive disorders	Medicinal	Hypertension
34	Aegle marmelos refers to which medicinal tree?	\N	Nirgundi	Bael	Vidanga	Anantmool	Plant Image	Bael
35	Moringa (Drumstick Tree) is used to treat which of the following?	\N	Malnutrition	Memory loss	Insomnia	Fever	Medicinal	Malnutrition
36	Which herb's scientific name is Rauvolfia serpentina?	\N	Sarpagandha	Vasa	Psyllium	Arjuna	Plant Image	Sarpagandha
37	What is the scientific name of Moringa?	\N	Pterocarpus marsupium	Moringa oleifera	Hemidesmus indicus	Nelumbo nucifera	Plant Image	Moringa oleifera
38	Commiphora wightii is the scientific name of which plant?	\N	Guggul	Amalaki	Shankhapushpi	Vijaysar	Plant Image	Guggul
39	Guggul is known for its role in treating which condition?	\N	High cholesterol	Asthma	Skin infections	Anxiety	Medicinal	High cholesterol
40	Terminalia chebula is known as which herb?	\N	Arjuna	Haritaki	Guduchi	Patharchatta	Plant Image	Haritaki
41	Haritaki is beneficial in treating which of the following conditions?	\N	Digestive disorders	Hair loss	Infections	Joint pain	Medicinal	Digestive disorders
42	Which herb has the scientific name Cyperus rotundus?	\N	Nagarmotha	Vidanga	Shatavari	Bhringraj	Plant Image	Nagarmotha
43	Boerhavia diffusa is commonly known as which herb?	\N	Anantmool	Bhringraj	Punarnava	Gokshura	Plant Image	Punarnava
44	Nagarmotha (Nut Grass) is used in Ayurveda for treating which of the following?	\N	Fever	Hypertension	Male infertility	Heart disease	Medicinal	Male infertility
45	What is the scientific name of Bhringraj?	\N	Eclipta prostrata	Adhatoda vasica	Withania somnifera	Fennel	Plant Image	Eclipta prostrata
46	Punarnava is widely used to treat which type of disorder?	\N	Kidney disorders	Skin diseases	Hair loss	Stress	Medicinal	Kidney disorders
47	Pterocarpus marsupium is the scientific name of which plant?	\N	Amalaki	Bael	Vijaysar	Kalonji	Plant Image	Vijaysar
48	Which plant is known scientifically as Butea monosperma?	\N	Shatavari	Palash	Brahmi	Psyllium	Plant Image	Palash
49	What is the scientific name of Amla?	\N	Terminalia arjuna	Phyllanthus emblica	Acorus calamus	Vitex negundo	Plant Image	Phyllanthus emblica
50	Convolvulus pluricaulis is known as which plant?	\N	Shankhapushpi	Ashwagandha	Kalmegh	Karela	Plant Image	Shankhapushpi
51	Which plant is traditionally used in Ayurveda to treat asthma and bronchitis?	\N	Vasa (Malabar Nut)	Karela (Bitter Melon)	Ashoka	Methi (Fenugreek)	Medicinal	Vasa (Malabar Nut)
52	Which herb has the scientific name Plumbago zeylanica?	\N	Ashwagandha	Chitrak	Mandukaparni	Kalonji	Plant Image	Chitrak
53	What disease is treated using the herb 'Hing (Asafoetida)'?	\N	Memory loss	Indigestion	Skin infections	Joint pain	Medicinal	Indigestion
54	What is the scientific name of Manjistha?	\N	Rubia cordifolia	Moringa oleifera	Terminalia chebula	Boerhavia diffusa	Plant Image	Rubia cordifolia
55	Embelia ribes refers to which herb?	\N	Vidanga	Guggul	Guduchi	Vasa	Plant Image	Vidanga
56	Which medicinal plant is effective in treating thyroid disorders?	\N	Triphala	Kachnar	Patharchatta	Curry Leaf	Medicinal	Kachnar
57	The plant 'Ashoka' is commonly used to treat which of the following conditions?	\N	Menstrual disorders	Asthma	Vitiligo	Kidney stones	Medicinal	Menstrual disorders
58	Which plant is known for helping with memory loss and anxiety?	\N	Aloe Vera	Mandukaparni (Gotu Kola)	Vacha	Bakuchi	Medicinal	Mandukaparni (Gotu Kola)
59	Which disease is cured by the use of 'Bakuchi (Psoralea)'?	\N	Digestive issues	Vitiligo	Menstrual disorders	Asthma	Medicinal	Vitiligo
60	Which disease is cured by the use of 'Bakuchi (Psoralea)'?	\N	Digestive issues	Vitiligo	Menstrual disorders	Asthma	Medicinal	Vitiligo
61	What is the primary benefit of using 'Triphala' in traditional medicine?	\N	Respiratory issues	Memory enhancement	Detoxification	Skin infections	Medicinal	Detoxification
62	Which of these plants is effective for managing diabetes?	\N	Jamun	Anantmool	Aloe Vera	Yarrow	Medicinal	Jamun
63	Which plant is used to treat kidney stones and urinary infections?	\N	Patharchatta (Bryophyllum)	Jamun	Lotus	Nagarmotha	Medicinal	Patharchatta (Bryophyllum)
64	'Karela (Bitter Melon)' is known for treating which condition?	\N	Skin infections	Diabetes	Menstrual disorders	Asthma	Medicinal	Diabetes
65	Which disease is commonly treated using the plant 'Curry Leaf'?	\N	Respiratory issues	Digestive disorders	Memory loss	Vitiligo	Medicinal	Digestive disorders
66	Which plant is effective for treating digestive issues and respiratory infections?	\N	Psyllium	Lotus	Mango Ginger	Vasa (Malabar Nut)	Medicinal	Vasa (Malabar Nut)
67	Which of the following diseases is treated with 'Methi (Fenugreek)'?	\N	Depression	Lactation issues	Kidney stones	Vitiligo	Medicinal	Lactation issues
68	Which plant is traditionally used to enhance brain function and promote speech clarity?	\N	Vacha	Mandukaparni (Gotu Kola)	Bakuchi	Patharchatta	Medicinal	Vacha
69	Which disease is treated using 'Ajwain (Carom Seeds)'?	\N	Psoriasis	Flatulence	Burns	Kidney stones	Medicinal	Flatulence
70	'Aloe Vera' is widely used to treat which of the following conditions?	\N	Respiratory issues	Burns	Menstrual disorders	Diabetes	Medicinal	Burns
71	What disease does 'Coriander' help alleviate?	\N	Skin infections	Diabetes	Digestive issues	Respiratory problems	Medicinal	Digestive issues
72	Which disease is treated using 'Yarrow'?	\N	Wounds	Psoriasis	Kidney stones	Anxiety	Medicinal	Wounds
73	The plant 'Bakul' is known for its effectiveness in treating which condition?	\N	Dental issues	Thyroid disorders	Indigestion	Rheumatism	Medicinal	Dental issues
74	'Psyllium' is used in traditional medicine to treat which condition?	\N	Fever	Constipation	Vitiligo	Asthma	Medicinal	Constipation
75	Which plant is commonly used for treating skin conditions such as psoriasis and vitiligo?	\N	Bakuchi	Methi	Aloe Vera	Anantmool	Medicinal	Bakuchi
76	Which disease is treated by the 'Lotus' plant?	\N	Respiratory infections	Memory loss	Diabetes	Thyroid disorders	Medicinal	Respiratory infections
77	Which of the following diseases is treated using 'Fennel'?	\N	High cholesterol	Skin infections	Menstrual disorders	Burns	Medicinal	High cholesterol
78	What is a common use of 'Nagarmotha' in traditional medicine?	\N	Treating indigestion	Treating vitiligo	Curing respiratory infections	Healing wounds	Medicinal	Treating indigestion
79	Which plant is used to treat skin diseases and reproductive issues?	\N	Anantmool	Patharchatta	Ashoka	Triphala	Medicinal	Ashoka
80	'Hing (Asafoetida)' is effective in treating which condition?	\N	Flatulence	Skin infections	Joint pain	Sore throat	Medicinal	Flatulence
81	Which plant is used to support digestive health and treat high cholesterol?	\N	Triphala	Psyllium	Anantmool	Jamun	Medicinal	Triphala
82	What disease does 'Mango Ginger' help to treat?	\N	Wounds	Cough and colds	Thyroid disorders	Psoriasis	Medicinal	Cough and colds
83	Which plant is beneficial for treating wounds and inflammation?	\N	Yarrow	Jamun	Coriander	Vacha	Medicinal	Yarrow
84	Which plant is used to treat respiratory problems and enhance hair health?	\N	Curry Leaf	Lotus	Jamun	Karela	Medicinal	Curry Leaf
\.


--
-- Data for Name: quiz; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quiz (id, title, description, image, category, questions) FROM stdin;
\.


--
-- Data for Name: quiz_result; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Name: garden_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.garden_id_seq', 5, true);


--
-- Name: garden_objects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.garden_objects_id_seq', 5, true);


--
-- Name: garden_plant_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.garden_plant_id_seq', 20, true);


--
-- Name: plants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.plants_id_seq', 87, true);


--
-- Name: questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.questions_id_seq', 84, true);


--
-- Name: quiz_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quiz_id_seq', 1, false);


--
-- Name: quiz_result_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--



--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--



--
-- Name: garden_objects garden_objects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden_objects
    ADD CONSTRAINT garden_objects_pkey PRIMARY KEY (id);


--
-- Name: garden garden_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden
    ADD CONSTRAINT garden_pkey PRIMARY KEY (id);


--
-- Name: garden_plant garden_plant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.garden_plant
    ADD CONSTRAINT garden_plant_pkey PRIMARY KEY (id);


--
-- Name: plants plants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.plants
    ADD CONSTRAINT plants_pkey PRIMARY KEY (id);


--
-- Name: questions questions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_pkey PRIMARY KEY (id);


--
-- Name: quiz quiz_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz
    ADD CONSTRAINT quiz_pkey PRIMARY KEY (id);


--
-- Name: quiz_result quiz_result_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz_result
    ADD CONSTRAINT quiz_result_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_garden_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_garden_id ON public.garden USING btree (id);


--
-- Name: ix_garden_objects_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_garden_objects_id ON public.garden_objects USING btree (id);


--
-- Name: ix_garden_plant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_garden_plant_id ON public.garden_plant USING btree (id);


--
-- Name: ix_garden_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_garden_slug ON public.garden USING btree (slug);


--
-- Name: ix_plants_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_plants_id ON public.plants USING btree (id);


--
-- Name: ix_plants_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_plants_slug ON public.plants USING btree (slug);


--
-- Name: ix_questions_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_questions_id ON public.questions USING btree (id);


--
-- Name: ix_quiz_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_quiz_id ON public.quiz USING btree (id);


--
-- Name: ix_quiz_result_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_quiz_result_id ON public.quiz_result USING btree (id);


--
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- Name: quiz_result quiz_result_quiz_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz_result
    ADD CONSTRAINT quiz_result_quiz_fkey FOREIGN KEY (quiz) REFERENCES public.quiz(id);


--
-- Name: quiz_result quiz_result_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quiz_result
    ADD CONSTRAINT quiz_result_user_fkey FOREIGN KEY ("user") REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

