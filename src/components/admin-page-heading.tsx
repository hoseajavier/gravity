export function AdminPageHeading({ title, description }: { title: string; description: string }) {
  return <div className="admin-page-heading"><p className="eyebrow">GRAVITY / ADMIN</p><h1>{title}</h1><p className="page-description">{description}</p></div>;
}
