import styles from './FloatingParticles.module.scss';

// 'embers' or 'snow'; for a new effect, add its class to the scss file and name it here
const EFFECT = 'snow';

const PARTICLES = [
  { left: '8%', size: 5, delay: 0, duration: 9 },
  { left: '18%', size: 3, delay: 2.2, duration: 11 },
  { left: '30%', size: 4, delay: 5, duration: 8 },
  { left: '42%', size: 2, delay: 6.2, duration: 13 },
  { left: '55%', size: 3, delay: 1.4, duration: 10 },
  { left: '68%', size: 5, delay: 3.6, duration: 12 },
  { left: '80%', size: 3, delay: 0.8, duration: 9 },
  { left: '90%', size: 4, delay: 4.4, duration: 11 },
];

export default function FloatingParticles() {
  return (
    <div className={styles[EFFECT]} aria-hidden="true">
      {PARTICLES.map((particle, i) => (
        <span
          key={i}
          className={styles.particle}
          style={{
            '--left': particle.left,
            '--size': `${particle.size}px`,
            '--delay': `${particle.delay}s`,
            '--duration': `${particle.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
