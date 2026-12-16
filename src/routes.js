import { index, route } from '@react-router/dev/routes';
export default [
  index('routes/home.jsx'),
  route('projects', 'routes/projects.jsx'),
  route('voices', 'routes/voices.jsx'),
  route('streams', 'routes/streams.jsx'),
  route('about', 'routes/about.jsx'),
  route('work-with-me', 'routes/work-with-me.jsx'),
  route('support', 'routes/support.jsx'),
  route('brand', 'routes/brand.jsx'),
  route('*', 'routes/not-found.jsx'),
];
