/**
 * Traductions anglaises (08/12/2026). Clé = texte français EXACT (cf. `translate.ts`).
 *
 * L'anglais ne couvre que Jalofa Moov (accueil + /moov, cf. `localeSupportsPath`) :
 * les pages Moov écrivent leurs textes dans les trois langues à côté du code
 * (`pickText`). Ce dictionnaire ne sert qu'à ce qui les entoure : en-tête,
 * pied de page, menus et panier communs au site. Une phrase absente reste en
 * français.
 */
export const en: Record<string, string> = {
  // En-tête et menus
  "JALOFA — accueil": "JALOFA — home",
  "Accès PRO offert": "Free PRO access",
  "Sélection JALOFA : accès PRO offert": "JALOFA selection: free PRO access",
  "Connexion": "Sign in",
  "Se connecter": "Sign in",
  "Créer un compte": "Create an account",
  "Panier": "Cart",
  "Menu": "Menu",
  "Navigation principale": "Main navigation",
  "Navigation tailleur": "Tailor navigation",
  "Accueil": "Home",
  "Boutique": "Shop",
  "Commandes": "Orders",
  "Notifications": "Notifications",
  "Ajouter un modèle": "Add a design",
  "Homme": "Men",
  "Femme": "Women",
  "Chaussures": "Shoes",
  "Tissus": "Fabrics",
  "Tailleurs": "Tailors",
  "Inspiration": "Inspiration",
  "Tous les modèles": "All designs",
  "Compte": "Account",
  "Mon compte": "My account",
  "Mes commandes": "My orders",
  "Espace commercial": "Sales dashboard",
  "Mes adresses": "My addresses",
  "Se déconnecter": "Sign out",

  // Pied de page
  "Contact": "Contact",
  "Explorer": "Explore",
  "Suivez-nous sur TikTok": "Follow us on TikTok",
  "Tous droits réservés.": "All rights reserved.",
  "Devenir tailleur": "Become a tailor",
  "App Jalofa Moov": "Jalofa Moov app",
  "Découvrir l'app": "Discover the app",
  "Conditions de l'app": "App terms",
  "Termes livreur": "Courier terms",
  "Confidentialité de l'app": "App privacy",
  "Objets interdits": "Prohibited items",
  "Questions fréquentes (FAQ)": "Frequently asked questions (FAQ)",
  "Conditions générales": "Terms and conditions",
  "Confidentialité": "Privacy",
  "Mentions légales": "Legal notice",
  "Cookies": "Cookies",

  // Panier et rappel de tenue (ouverts depuis l'en-tête)
  "Mon panier": "My cart",
  "Votre panier est vide": "Your cart is empty",
  "Ajouté au panier": "Added to cart",
  "Retirer du panier": "Remove from cart",
  "Continuer mes achats": "Continue shopping",
  "Valider mon panier": "Check out",
  "Paiement sécurisé": "Secure payment",
  "Total": "Total",
  "Plus que": "Only",
  "de tissus pour la livraison offerte": "more in fabrics for free delivery",
  "Bravo ! La livraison de vos tissus est offerte": "Great! Delivery of your fabrics is free",
  "Fermer": "Close",
  "Continuer": "Continue",
  "Acheter le tissu": "Buy the fabric",
  "Votre tenue vous attend": "Your outfit is waiting",
  "Vous aviez choisi {fabric} pour votre {model}.": "You had chosen {fabric} for your {model}.",
  "Vous aviez choisi {fabric} pour vous faire coudre une tenue.":
    "You had chosen {fabric} to have an outfit made.",
};
