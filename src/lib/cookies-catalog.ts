/**
 * Liste des cookies / traceurs utilisés par le site.
 * Affichée dans le panneau de préférences et sur la page /cookies :
 * à tenir à jour si un service est ajouté ou retiré.
 */

type CookieInfo = {
  name: string;
  provider: string;
  purpose: string;
  duration: string;
};

export type CookieCategory = {
  id: "necessary" | "analytics";
  title: string;
  description: string;
  required: boolean;
  cookies: CookieInfo[];
};

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

export const COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: "necessary",
    title: "Cookies nécessaires",
    description:
      "Indispensables au fonctionnement du site, notamment à la connexion à votre compte. Ils sont exemptés de consentement et ne servent à aucun suivi publicitaire.",
    required: true,
    cookies: [
      {
        name: "better-auth.session_token",
        provider: "Ce site",
        purpose: "Maintient votre connexion à votre espace membre (nom précédé de « __Secure- » en HTTPS).",
        duration: "7 jours",
      },
      {
        name: "better-auth.session_data",
        provider: "Ce site",
        purpose: "Copie signée de votre session pour accélérer l'affichage des pages (nom précédé de « __Secure- » en HTTPS).",
        duration: "5 minutes",
      },
      // Inutile sans mesure d'audience : aucun choix n'est alors demandé.
      ...(GA_ID
        ? [
            {
              name: "jc_consent",
              provider: "Ce site",
              purpose: "Mémorise vos choix concernant les cookies.",
              duration: "6 mois",
            },
          ]
        : []),
    ],
  },
  // Sans outil de mesure configuré, la catégorie (et la bannière) disparaît.
  ...(GA_ID
    ? [
        {
          id: "analytics",
          title: "Mesure d'audience",
          description:
            "Nous aident à savoir combien de personnes visitent le site, quelles pages les intéressent et comment elles nous ont trouvés (recherche Google, Instagram…). Désactivés tant que vous ne les acceptez pas.",
          required: false,
          cookies: [
            {
              name: "_ga",
              provider: "Google Analytics (Google Ireland Ltd.)",
              purpose: "Distingue les visiteurs pour produire des statistiques de fréquentation.",
              duration: "13 mois",
            },
            {
              name: `_ga_${GA_ID.replace(/^G-/, "")}`,
              provider: "Google Analytics (Google Ireland Ltd.)",
              purpose: "Conserve l'état de la visite en cours (pages consultées, durée).",
              duration: "13 mois",
            },
          ],
        },
      ] satisfies CookieCategory[]
    : []),
];

/** Un accord n'est à demander que s'il existe des cookies non indispensables. */
export const NEEDS_CONSENT = COOKIE_CATEGORIES.some((c) => !c.required);
