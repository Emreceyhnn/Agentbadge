import { ImageResponse } from 'next/og';

export const alt = 'agentbadge — Is your repo AI-agent-ready?';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BADGES = [
  { score: '94/100 · agent-ready (A)', color: '#22c55e', text: '#ffffff' },
  { score: '72/100 · agent-friendly (B)', color: '#3b82f6', text: '#ffffff' },
  { score: '41/100 · agent-tolerated (C)', color: '#eab308', text: '#000000' },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #0b0f19 0%, #1e1b4b 100%)',
          color: '#f3f4f6',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 800, color: '#a5b4fc' }}>agentbadge</div>
        <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.1, marginTop: 24, maxWidth: 1000 }}>
          Is your repo AI-agent-ready?
        </div>
        <div style={{ fontSize: 30, color: '#9ca3af', marginTop: 20, maxWidth: 980 }}>
          Score it 0–100 and add a live README badge with one line of Markdown.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 44 }}>
          {BADGES.map((b) => (
            <div key={b.score} style={{ display: 'flex', fontSize: 26, marginTop: 12, borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ background: '#1e293b', color: '#fff', padding: '6px 16px' }}>agentbadge</div>
              <div style={{ background: b.color, color: b.text, padding: '6px 16px' }}>{b.score}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
