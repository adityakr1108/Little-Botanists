// Display painting info in the DOM
export const displayPaintingInfo = (popup, plant) => {
  if (!popup) return;

  // Update plant name and scientific name
  popup.querySelector('h1').textContent = plant.name;
  popup.querySelector('h2').textContent = plant.scientific_name;

  // Update description
  popup.querySelector('.description').textContent = plant.description;

  // Populate the diseases treated list
  const diseaseContainer = popup.querySelector('.disease');
  diseaseContainer.innerHTML = ''; // Clear previous list
  (plant.diseases_treated ?? []).forEach(disease => {
    const li = document.createElement('li');
    li.textContent = disease;
    diseaseContainer.appendChild(li);
  });

  // Populate the regions found list
  const foundInContainer = popup.querySelector('.found-in');
  foundInContainer.innerHTML = ''; // Clear previous list
  (plant.region ?? []).forEach(region => {
    const li = document.createElement('li');
    li.textContent = region;
    foundInContainer.appendChild(li);
  });

  // Show the popup

  popup.style.display = 'block';

};

// Hide painting info in the DOM
export const hidePaintingInfo = (popup) => {
  if (popup) popup.style.display = 'none';
};

