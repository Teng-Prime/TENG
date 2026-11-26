import { ImageResponse } from 'next/og';

export const alt = 'TENG — Developer | Creator | Digital Innovator';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background:
            'radial-gradient(circle at 82% 20%, rgba(0, 217, 255, 0.22), transparent 45%), radial-gradient(circle at 18% 82%, rgba(22, 119, 255, 0.26), transparent 50%), radial-gradient(circle at 55% 50%, rgba(133, 92, 255, 0.14), transparent 55%), linear-gradient(135deg, #05070B 0%, #080D18 55%, #101522 100%)',
          color: '#F5F7FF',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 20px',
              borderRadius: '999px',
              border: '1px solid rgba(0, 217, 255, 0.35)',
              backgroundColor: 'rgba(22, 119, 255, 0.12)',
              fontSize: '18px',
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: '#00D9FF',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: '#00D9FF',
              }}
            />
            DIGITAL UNIVERSE
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '18px',
              letterSpacing: '0.14em',
              color: 'rgba(245, 247, 255, 0.55)',
            }}
          >
            teng.dev
          </div>
        </div>

        {/* Center Hero Wordmark */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              fontSize: '132px',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            <span style={{ color: '#F5F7FF' }}>TENG</span>
            <span style={{ color: '#00D9FF' }}>.</span>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '36px',
              fontWeight: 700,
              letterSpacing: '0.24em',
              color: '#00D9FF',
            }}
          >
            THINK. BUILD. INNOVATE.
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '24px',
              color: 'rgba(245, 247, 255, 0.72)',
              maxWidth: '820px',
              lineHeight: 1.4,
            }}
          >
            Full-Stack Development • Artificial Intelligence • Automation • Cloud &amp; Creative Technology
          </div>
        </div>

        {/* Bottom Accent Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingTop: '24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '16px',
              fontSize: '18px',
              color: 'rgba(245, 247, 255, 0.6)',
            }}
          >
            <span>Next.js</span>
            <span style={{ color: '#1677FF' }}>•</span>
            <span>TypeScript</span>
            <span style={{ color: '#00D9FF' }}>•</span>
            <span>Three.js</span>
            <span style={{ color: '#855CFF' }}>•</span>
            <span>AI Systems</span>
          </div>

          <div
            style={{
              display: 'flex',
              width: '140px',
              height: '4px',
              borderRadius: '2px',
              background: 'linear-gradient(90deg, #1677FF 0%, #00D9FF 50%, #855CFF 100%)',
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
