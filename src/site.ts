// Réglages du site. Les liens vides sont masqués automatiquement.
export const site = {
  email: 'kombateyendoumam22@gmail.com',
  linkedin: '', // ex : https://www.linkedin.com/in/ton-profil
  
  // vide dans l'aperçu intégré (les téléchargements y sont bloqués), le bouton est alors masqué
  cv: import.meta.env.VITE_PREVIEW ? '' : './CV_Yendoumam_Kombate.pdf',
  photo: './photo.webp',
}
