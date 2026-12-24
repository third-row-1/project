import { House, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Settings.css';

export default function Settings() {
    return (
        <div className="notebook-page">
            <h1 className="notebook-title">הגדרות</h1>

            <div className="settings-links">
                <Link className="settings-link" to="/settings-household">
                    <House size={24} aria-hidden="true" />
                    <span>הגדרות משק בית</span>
                </Link>

                <Link className="settings-link" to="/update-personal-details">
                    <Pencil size={24} aria-hidden="true" />
                    <span>עדכון פרטים אישיים</span>
                </Link>
            </div>
        </div>
    );
}