export default function Layout({ children }) {
  return (
    <main className="layout">
      {/* 배경 별 */}
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="star"
          style={{
            top: `${Math.random() * 90}%`,
            left: `${Math.random() * 95}%`,
            animationDelay: `${(i * 0.3) % 3}s`,
            animationDuration: `${1.5 + (i % 3) * 0.7}s`,
            fontSize: `${0.5 + (i % 4) * 0.3}rem`,
          }}
        >
          ★
        </span>
      ))}
      {children}
    </main>
  );
}
