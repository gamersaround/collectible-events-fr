/** TCG landing titles / H1 / meta. Facts only: the pages list those formats. */

export function tcgLandingCopy(locale: string, tcgLabel: string): {
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  formatsHeading: string;
} {
  const isFr = locale === "fr";
  const title = isFr
    ? `Conventions, tournois et bourses ${tcgLabel} en Europe`
    : `${tcgLabel} conventions, tournaments and card shows in Europe`;
  const description = isFr
    ? `Agenda des conventions, salons TCG, card shows, tournois et bourses ${tcgLabel} en Europe (France, Belgique, Royaume-Uni…). Mis à jour chaque jour.`
    : `${tcgLabel} conventions, TCG fairs, card shows and tournaments in Europe (France, Belgium, UK…). Calendar updated daily.`;
  const h1 = title;
  const subtitle = isFr
    ? `Tournois, bourses, salons TCG et conventions ${tcgLabel} : calendrier Europe actualisé quotidiennement.`
    : `Tournaments, trade fairs, card shows and ${tcgLabel} conventions: Europe calendar updated daily.`;
  const formatsHeading = isFr
    ? `Tournois, bourses et conventions ${tcgLabel}`
    : `${tcgLabel} tournaments, card shows and conventions`;
  return { title, description, h1, subtitle, formatsHeading };
}
