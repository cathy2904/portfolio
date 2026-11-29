# Portfolio de Yendoumam Kombate

Site statique en React, TypeScript et Vite, avec la police Montserrat et des animations Framer Motion.
Interface façon jeu vidéo : écran titre, journal de quêtes (expériences), inventaire (compétences), diplômes, contact.
Le site est bilingue (français et anglais) avec un thème sombre et un thème clair.

## Modifier le contenu

- `src/content.ts` : tous les textes, en français et en anglais.
- `src/site.ts` : email, liens LinkedIn et GitHub (un lien vide est masqué), CV et photo.
- `public/` : `photo.webp`, `photo.jpg` et `CV_Yendoumam_Kombate.pdf`. Remplace-les en gardant les mêmes noms.
- `src/styles.css` : couleurs et styles (variables en haut du fichier).

## Lancer en local

```bash
npm install
npm run dev
```

## Déployer sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit le site et le publie à chaque envoi sur la branche `main`.

1. Crée un dépôt vide sur GitHub (par exemple `portfolio`), sans README.
2. Dans le dépôt GitHub : Settings, Pages, et dans Source choisis **GitHub Actions**.
3. Dans ce dossier, envoie le code :

```bash
git init
git add .
git commit -m "Premier envoi du portfolio"
git branch -M main
git remote add origin https://github.com/TON-PSEUDO/portfolio.git
git push -u origin main
```

4. Onglet Actions du dépôt : suis l'exécution. Quand elle est verte, le site est en ligne sur `https://TON-PSEUDO.github.io/portfolio/`.

Le site fonctionne dans un sous-dossier grâce à `base: './'` dans `vite.config.ts`, il n'y a rien à régler.
