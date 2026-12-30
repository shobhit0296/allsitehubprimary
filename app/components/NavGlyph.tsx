export default function NavGlyph({ label }: { label: string }) {
  const paths: Record<string, React.ReactNode> = {
    Home: <><path d="m3 10 9-7 9 7" /><path d="M5.5 9v11h13V9M9.5 20v-7h5v7" /></>,
    About: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    Request: <><path d="M5 5h14v11H9l-4 4z" /><path d="M9 10h6m-3-3v6" /></>,
    DMCA: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7m-7 4h5" /></>,
    Benefits: <><path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z" /></>,
    Methodology: <><path d="M5 5h14v15H5zM8 9l1 1 2-2m-3 6 1 1 2-2m3-4h3m-3 5h3" /></>,
  };
  return (
    <svg className="nav-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[label]}
    </svg>
  );
}
