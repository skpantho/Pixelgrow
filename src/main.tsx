import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start application.';
    rootEl.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.style.cssText =
      'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#0C0C0E;color:#F5F4F0;font-family:system-ui,sans-serif;';
    const box = document.createElement('div');
    box.style.cssText =
      'max-width:440px;width:100%;border:1px solid #27272A;border-radius:12px;padding:28px;background:#141418;';
    const title = document.createElement('h1');
    title.style.cssText = 'font-size:20px;font-weight:600;margin:0 0 8px;';
    title.textContent = 'PixelGrow failed to load';
    const desc = document.createElement('p');
    desc.style.cssText = 'font-size:14px;color:#A1A1AA;margin:0 0 20px;line-height:1.5;';
    desc.textContent = message;
    const btn = document.createElement('button');
    btn.style.cssText =
      'padding:10px 18px;border:none;border-radius:8px;background:#2563EB;color:#fff;font-size:14px;font-weight:500;cursor:pointer;';
    btn.textContent = 'Reload Page';
    btn.onclick = () => window.location.reload();
    box.appendChild(title);
    box.appendChild(desc);
    box.appendChild(btn);
    wrapper.appendChild(box);
    rootEl.appendChild(wrapper);
  }
}
