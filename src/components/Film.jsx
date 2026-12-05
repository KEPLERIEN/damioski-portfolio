// Boucle vidéo muette d'une étude de cas (public/video/{name}.webm|mp4 + affiche .webp).
// Rien n'est chargé avant l'approche de l'écran (preload="none") ; la lecture, la pause hors
// écran et le bouton sont gérés par src/motion/film.js. Reduced motion : la vidéo reste
// sur son affiche tant qu'on n'appuie pas sur Lecture.
export default function Film({ name, w, h, label, caption }) {
  return (
    <figure className="film" data-film>
      <div className="film__frame">
        <video
          className="film__video"
          width={w}
          height={h}
          poster={`/video/${name}.webp`}
          muted
          loop
          playsInline
          preload="none"
          aria-label={caption}
        >
          <source src={`/video/${name}.webm`} type="video/webm" />
          <source src={`/video/${name}.mp4`} type="video/mp4" />
        </video>
        <button type="button" className="film__toggle mono" data-film-toggle aria-pressed="false">
          <span className="film__icon" aria-hidden="true" />
          <span className="film__state">Lecture</span>
        </button>
      </div>
      <figcaption className="film__caption">
        <span className="film__label mono">{label}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
