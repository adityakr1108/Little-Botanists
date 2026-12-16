import * as THREE from "three";
import { displayPaintingInfo, hidePaintingInfo } from "./paintingInfo.js";
import { updateMovement } from "./movement.js";

export function setupRendering(scene, camera, renderer, plants, controls, walls, container) {
  const clock = new THREE.Clock();
  const popup = container.querySelector("#plant-popup");
  const banner = container.querySelector("#tourBanner");
  const closeButton = container.querySelector("#closeBannerButton");
  const speech = window.speechSynthesis;
  const coveredPlants = new Set();
  let currentPlantId;
  let utterance;

  function stopSpeaking() {
    if (!utterance) return;
    utterance.onend = null;
    speech.cancel();
    utterance = undefined;
  }

  function speak(plant) {
    if (!speech || typeof SpeechSynthesisUtterance !== "function") return;

    stopSpeaking();
    utterance = new SpeechSynthesisUtterance(getRandomTTSMessage(plant));
    const voices = speech.getVoices();
    utterance.voice = voices.find((voice) => voice.name.toLowerCase().includes("female"))
      ?? voices[0] ?? null;
    utterance.pitch = 1.3;
    utterance.onend = () => {
      utterance = undefined;
      coveredPlants.add(plant.id);
      if (banner && coveredPlants.size === plants.length) banner.style.display = "block";
    };
    speech.speak(utterance);
  }

  function hideBanner() {
    banner.style.display = "none";
  }

  closeButton?.addEventListener("click", hideBanner);
  renderer.setAnimationLoop(() => {
    updateMovement(Math.min(clock.getDelta(), 0.1), controls, camera, walls);

    const plant = plants.find((model) => camera.position.distanceTo(model.position) < 7)?.data;
    if (plant?.id !== currentPlantId) {
      currentPlantId = plant?.id;
      if (plant) {
        displayPaintingInfo(popup, plant);
        speak(plant);
      } else {
        hidePaintingInfo(popup);
        stopSpeaking();
      }
    }

    renderer.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    closeButton?.removeEventListener("click", hideBanner);
    hidePaintingInfo(popup);
    stopSpeaking();
  };
}

function getRandomTTSMessage(plantData) {
  const diseases = [...(plantData.diseases_treated ?? [])];
  const regions = [...(plantData.region ?? [])];
  const scientificName = plantData.scientific_name;
  const name = plantData.name;

  // Randomly select two diseases and two regions
  const randomDiseases = diseases.sort(() => 0.5 - Math.random()).slice(0, 2);
  const randomRegions = regions.sort(() => 0.5 - Math.random()).slice(0, 2);

  // Randomize the message format
  const messages = [
    `${name}, scientifically known as ${scientificName}, a powerful herb treating ${randomDiseases[0]} and ${randomDiseases[1]}, found widely in ${randomRegions[0]} and ${randomRegions[1]}.`,
    `Meet ${name}, also called ${scientificName}, known for curing ${randomDiseases[0]} and ${randomDiseases[1]}, from the green fields of ${randomRegions[0]} and ${randomRegions[1]}.`,
    `${name}, or ${scientificName}, a revered herb treating ${randomDiseases[0]} and ${randomDiseases[1]}, grows in ${randomRegions[0]} and ${randomRegions[1]}.`,
    `Introducing ${name}, scientifically ${scientificName}, helping with ${randomDiseases[0]} and ${randomDiseases[1]}, found in the lush regions of ${randomRegions[0]} and ${randomRegions[1]}.`,
    `${name}, known as ${scientificName}, a natural remedy for ${randomDiseases[0]} and ${randomDiseases[1]}, flourishing in ${randomRegions[0]} and ${randomRegions[1]}.`
  ];

  // Select a random message
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];

  return randomMessage;
}