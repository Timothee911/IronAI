export const ONBOARDING_STEPS = [
  { key: "prenom", label: "Comment tu t'appelles ?", placeholder: "Ton prénom", type: "text", emoji: "👋" },
  { key: "age", label: "Quel âge as-tu ?", placeholder: "Ex: 25", type: "number", emoji: "🎂", unit: "ans" },
  { key: "poids", label: "Quel est ton poids actuel ?", placeholder: "Ex: 75", type: "number", emoji: "⚖️", unit: "kg" },
  { key: "taille", label: "Quelle est ta taille ?", placeholder: "Ex: 178", type: "number", emoji: "📏", unit: "cm" },
  { key: "niveau", label: "Quel est ton niveau ?", type: "choice", emoji: "🏋️", choices: ["Débutant", "Intermédiaire", "Avancé"] },
  { key: "objectif", label: "Quel est ton objectif ?", type: "choice", emoji: "🎯", choices: ["Prise de masse", "Perte de graisse", "Force", "Endurance", "Remise en forme"] },
];
