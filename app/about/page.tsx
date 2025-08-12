export default function AboutPage(){
  return (
    <div className="prose prose-invert max-w-none">
      <h1>About</h1>
      <p><strong>Chart Vision Zero</strong> is a zero-cost, zero-setup, 100% client-side app for educational chart pattern exploration.</p>
      <ul>
        <li>No servers, no tracking</li>
        <li>OpenCV.js + Tesseract.js in Web Workers</li>
        <li>Static export for Vercel & GitHub Pages</li>
      </ul>
    </div>
  );
}