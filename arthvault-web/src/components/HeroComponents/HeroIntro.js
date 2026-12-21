import React from "react";
import { Link } from "react-router-dom";
import BRAND from "../../config/brand";
import logo from "../../assets/images/logo.png";

// Rebuilt after recovery: the original render() was lost. Layout follows the
// other hero sections (css/HeroPage.css) and uses the global design tokens.

const ANIMATION_DURATION = 600;

const styles = {
  section: {
    width: "100%",
    maxWidth: "960px",
    margin: "0 auto",
    padding: "var(--space-6) var(--space-3)",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    rowGap: "var(--space-3)",
    opacity: 0,
  },
  logo: {
    width: "180px",
    height: "auto",
  },
  heading: {
    fontSize: "44px",
    fontWeight: 800,
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    color: "var(--primary)",
    maxWidth: "720px",
  },
  description: {
    maxWidth: "640px",
    fontSize: "var(--font-size-lg)",
    lineHeight: 1.6,
    color: "var(--muted)",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: "var(--space-2)",
    rowGap: "var(--space-1)",
    marginTop: "var(--space-1)",
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "44px",
    padding: "0 var(--space-3)",
    fontWeight: 600,
    color: "#FFFFFF",
    backgroundColor: "var(--primary)",
    border: "1px solid var(--primary)",
    borderRadius: "var(--radius-sm)",
    textDecoration: "none",
  },
  secondary: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "44px",
    padding: "0 var(--space-2)",
    fontWeight: 600,
    color: "var(--primary)",
    textDecoration: "none",
  },
};

class HeroIntro extends React.PureComponent {
  constructor(props) {
    super(props);
    this.sectionRef = React.createRef();
    this.frame = null;
  }

  componentDidMount() {
    const node = this.sectionRef.current;
    if (!node) return;

    // Respect the reduced-motion preference (global.css does the same for CSS
    // animations): show the section immediately instead of animating it.
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || typeof window.requestAnimationFrame !== "function") {
      node.style.opacity = "1";
      return;
    }

    const ease = makeEaseOut(quad);
    let start = null;

    const step = (timestamp) => {
      if (start === null) start = timestamp;
      const progress = Math.min((timestamp - start) / ANIMATION_DURATION, 1);
      const value = ease(progress);
      node.style.opacity = String(value);
      node.style.transform = `translateY(${(1 - value) * 16}px)`;
      if (progress < 1) {
        this.frame = window.requestAnimationFrame(step);
      } else {
        this.frame = null;
      }
    };

    this.frame = window.requestAnimationFrame(step);
  }

  componentWillUnmount() {
    if (this.frame !== null) {
      window.cancelAnimationFrame(this.frame);
      this.frame = null;
    }
  }

  render() {
    return (
      <section className="hero__body__intro" ref={this.sectionRef} style={styles.section}>
        <img src={logo} alt={BRAND.NAME} style={styles.logo} />
        <h1 style={styles.heading}>Your investments, organised in one place</h1>
        <p style={styles.description}>
          {BRAND.NAME} helps you track, review and manage your portfolio from a single, simple dashboard.
        </p>
        <div style={styles.actions}>
          <Link to="/access/login" style={styles.primary}>
            Login
          </Link>
          <Link to="/about" style={styles.secondary}>
            Learn more about {BRAND.NAME}
          </Link>
        </div>
      </section>
    );
  }
}

function quad(progress) {
      return Math.pow(progress, 2);
    }

function makeEaseOut(delta) {
      return function (progress) {
        return 1 - delta(1 - progress);
      };
    }

export default HeroIntro;
