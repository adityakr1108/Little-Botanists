function GardenSlide({ imageSrc, imageAlt, title, description }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
      <img
        src={imageSrc}
        alt={imageAlt}
        className="absolute left-0 top-0 h-screen w-screen object-cover mix-blend-overlay"
      />
      <h2 className="relative z-10 text-center text-4xl font-bold uppercase tracking-wider text-white drop-shadow-lg sm:text-5xl md:text-6xl">
        {title}
      </h2>
      <p className="relative z-10 mt-4 max-w-2xl text-center text-lg font-medium tracking-wide text-gray-200 drop-shadow sm:text-xl">
        {description}
      </p>
    </div>
  );
}

export default GardenSlide;
