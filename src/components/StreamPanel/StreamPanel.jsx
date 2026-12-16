import './StreamPanel.css';
export default function StreamPanel({show}) {
  return <article className="stream-panel surface">
    <h3>{show.name}</h3>
    <p>{show.description}</p>
    {show.roles && <dl className="stream-panel__roles">{show.roles.map(role => <div key={role.name} data-role={role.name.toLowerCase()}><dt>{role.name}</dt><dd>{role.description}</dd></div>)}</dl>}
  </article>;
}
