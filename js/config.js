/* =========================================================
   RÉGLAGES DU JEU — à remplir une seule fois
   ========================================================= */
window.QUIZ_CONFIG = {
  // Adresse du projet Supabase (Project URL), ex. "https://abcdefgh.supabase.co"
  supabaseUrl: "https://trrarovpvslflqtibybd.supabase.co",
  // Clé publique du projet (anon / publishable key)
  supabaseAnonKey: "sb_publishable_jxCFsBOPjlfcRaCI9TKoqg_SphRgVRq",
  // Nom du salon de jeu (changez-le pour repartir de zéro)
  room: "noel-famille-2026",
  // Code secret demandé à l'ouverture de la page animatrice
  hostPin: "2512",
  // Temps pour les questions à choix et vrai/faux, en secondes
  qcmSeconds: 15,
  // Temps pour les réponses à écrire (texte ou nombre), en secondes
  libreSeconds: 30,
  // Temps pour « Qui est le plus susceptible de… », en secondes
  otherSeconds: 15,
  // Nombre de questions par thème et par manche
  questionsParManche: 6,
  // Exceptions : nombre de questions par manche pour certains thèmes
  questionsParTheme: { "Retour à l’école": 8, "Actu et tendances": 10 }
};
