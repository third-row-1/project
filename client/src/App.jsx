import { BrowserRouter, NavLink } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import './App.css';
import './styles/notebook.css';
import './styles/notebook-motion.css';

function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
      <footer className="app-footer">
        <NavLink to="/accessibility">הצהרת נגישות</NavLink>
      </footer>
        </BrowserRouter>
    );
}

export default App;