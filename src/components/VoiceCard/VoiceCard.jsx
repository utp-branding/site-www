import ThemeMark from '../ThemeMark/ThemeMark.jsx';
import './VoiceCard.css';
export default function VoiceCard({voice}) {
  return <article className={'voice-card surface voice-card--' + voice.id}>
    <div className="voice-card__identity">
      <ThemeMark variants={voice.mark} width={80} />
      <div><h2>{voice.name}</h2><p className="voice-card__persona">{voice.voice}</p></div>
    </div>
    <p>{voice.description}</p>
    <div className="voice-card__reading">
      <h3>Start here</h3>
      {voice.posts.map(post => <div key={post.url}><a href={post.url}>{post.title}</a><p>{post.description}</p></div>)}
    </div>
    <a className="voice-card__all" href={voice.url}>Read {voice.name}</a>
  </article>;
}
