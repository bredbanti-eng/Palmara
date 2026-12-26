// Re-mounted on every navigation, so each page fades in softly.
export default function Template({ children }) {
  return <div className="page-fade">{children}</div>;
}
