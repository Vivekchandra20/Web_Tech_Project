import { NavLink } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";

const THEME_STORAGE_KEY = "estateRelayTheme";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || "light");

  useEffect(() => {
    document.body.classList.toggle("theme-dark", theme === "dark");
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <header className="site-header">
      <div className="logo">EstateRelay</div>
      <nav className="nav-links">
        <NavLink to="/" end>
          Explore
        </NavLink>
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <button type="button" className="ghost-button" onClick={handleToggleTheme}>
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button type="button" className="ghost-button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Seller Login</NavLink>
            <button type="button" className="ghost-button" onClick={handleToggleTheme}>
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <NavLink to="/register" style={{color:"white"}} className="cta-link">
              Become a Seller
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
