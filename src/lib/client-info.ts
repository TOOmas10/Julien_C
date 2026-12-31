export type Client = { prenom: string; nom: string; email: string; tel?: string | null };

type ClientUser = {
  name: string;
  email: string;
  prenom?: string | null;
  nom?: string | null;
  tel?: string | null;
};

/** Coordonnées d'un client. Sans prénom ou nom enregistré, on les déduit du nom complet. */
export function clientOf(user: ClientUser) {
  const [firstWord, ...otherWords] = user.name.split(" ");
  return {
    prenom: user.prenom ?? firstWord,
    nom: user.nom ?? otherWords.join(" "),
    email: user.email,
    tel: user.tel ?? null,
  };
}
