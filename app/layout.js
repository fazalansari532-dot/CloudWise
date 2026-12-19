import './globals.css';
export const metadata = { title: 'CloudWise' };
export default function L({ children }) {
  return (<html lang="en"><body>
    <h1>☁️ CloudWise</h1>
    <nav><a href="/">Advisor</a><a href="/compare">Compare</a><a href="/how-we-decide">How we decide</a></nav>
    {children}</body></html>);
}
