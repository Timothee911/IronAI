# IronAI - Coach Musculation IA

Application web de musculation avec coach IA intégré.

## 🚀 Démarrage rapide

### Prérequis
- Node.js (v16+)
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install
```

### Développement

```bash
# Lancer le serveur de développement
npm run dev
# ou
npm start
```

L'application s'ouvrira automatiquement sur `http://localhost:3000`

### Production

```bash
# Construire pour la production
npm run build

# Lancer la version build
npx serve dist
```

## 📦 Structure du projet

```
app_code/
├── src/
│   ├── index.js           # Point d'entrée
│   └── App.js             # Composant principal
├── public/
│   └── index.html         # Template HTML
├── constants/
│   ├── colors.js          # Palette de couleurs
│   ├── plans.js           # Plans d'abonnement
│   ├── exercises.js       # Liste d'exercices
│   ├── onboardingSteps.js # Étapes d'onboarding
│   └── styles.js          # Styles réutilisables
├── code                   # Composant App (ancien format)
├── webpack.config.js      # Config webpack
├── .babelrc              # Config Babel
└── package.json          # Dépendances
```

## 📋 Fonctionnalités

- 🏠 Dashboard avec statistiques
- 💪 Gestion des séances d'entraînement
- 📋 Programmes manuels et générés par IA
- 📈 Suivi de la progression
- 🤖 Coach IA (mode premium)
- 👤 Gestion du profil utilisateur
- ⚡ Abonnements et plans

## 🛠️ Scripts

- `npm run dev` - Démarrage en développement avec hot-reload
- `npm run build` - Build production
- `npm run lint` - Vérifier la syntaxe
- `npm run format` - Formater le code

## 🎨 Design

- Interface mobile-first
- Design sombre épuré
- Animations fluides
- Responsive et intuitif

## 📝 Licence

MIT
