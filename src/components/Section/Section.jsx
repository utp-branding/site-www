import './Section.css';
export default function Section({title, children, introduction, className = '', action, id}) {
  return <section className={'section ' + className} aria-labelledby={id} >
    {title && <header className="section__header"><div><h2 id={id}>{title}</h2>{introduction && <p>{introduction}</p>}</div>{action}</header>}
    {children}
  </section>;
}
export function PageIntro({title, children}) {
  return <header className="page-intro"><h1>{title}</h1>{children}</header>;
}
