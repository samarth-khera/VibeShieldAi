import Image from "next/image";

export function EditorialHero({ title, description, image, actions }: {
  title: string;
  description: string;
  image: string;
  actions: React.ReactNode;
}) {
  return (
    <section className="editorial-hero" aria-labelledby="editorial-title">
      <div className="launch-wrap editorial-opening">
        <div>
          <h1 id="editorial-title">{title}</h1>
          <p>{description}</p>
          <div className="story-actions">{actions}</div>
        </div>
        <div className="editorial-photo" aria-hidden="true">
          <Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 55vw" preload data-story-image />
        </div>
      </div>
    </section>
  );
}
