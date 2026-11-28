import { InstallBox } from "../components/install-box";
import { PageBar } from "../components/page-bar";

/** The homepage: the name, the tagline, the install command and the idea behind it. */
export default function HomePage() {
  return <>
    <PageBar title="Introduction" heading={false} />
    <div className="page home">
    <header className="home-hero">
      <div className="home-hero-text">
        <h1>Silicon UI</h1>
        <p>The design system every Team of Silicons app is built on.</p>
        <InstallBox />
        <p className="home-vision">Made for dense interfaces: screens that hold a lot and still read calmly. Controls are compact by default, type comes in a few clear roles, and space is spent between sections rather than inside them, so a page can show more without feeling crowded.</p>
      </div>
    </header>
    </div>
  </>;
}
