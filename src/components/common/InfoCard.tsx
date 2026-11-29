export default function InfoCard({ icon, title, text }: { icon: string; title: string; text?: string }) {
  return (
    <article className="info-card">
      <i>{icon}</i>
      <b>{title}</b>
      {text && <p>{text}</p>}
    </article>
  );
}
