import { NavLink } from 'react-router-dom'

const Header = () => {
  return (
    <header className="header">
      <div className="header-logo">
        <h2>Nerd Cart</h2>
      </div>

      <nav className="header-nav">
        <NavLink to="/" end>
         רשימת קניות
        </NavLink>

        <NavLink to="/households">
          הרשימות שלך
        </NavLink>

        <NavLink to="/shopping-lists">
          משקי בית
        </NavLink>

        <NavLink to="/login">
          הגדרות
        </NavLink>
      </nav>
    </header>
  )
}

export default Header