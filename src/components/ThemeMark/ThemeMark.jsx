import './ThemeMark.css';
export default function ThemeMark({ variants, className = '', width = 84, height = width, alt = '' }) {
  return <span className={'theme-mark ' + className}>
    <img className="theme-mark__dark" src={variants.dark} alt={alt} width={width} height={height} />
    <img className="theme-mark__light" src={variants.light} alt={alt} width={width} height={height} />
  </span>;
}
