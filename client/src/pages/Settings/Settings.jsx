import { ChevronLeft, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import NotebookArt from '../../components/Notebook/NotebookArt';
import './Settings.css';

const settings = [
    { to: '/settings-household', label: 'הגדרות משק בית', illustration: 'house' },
    { to: '/update-personal-details', label: 'עדכון פרטים אישיים', icon: Pencil, tone: 'warm' },
];

export default function Settings() {
    return (
        <section className="notebook-page">
            <h1 className="notebook-title">הגדרות</h1>
            <div className="notebook-card-grid">
                {settings.map(({ to, label, illustration, icon: Icon, tone }) => (
                    <Link key={to} className="notebook-card settings-link" data-tone={tone} to={to}>
                        {illustration ? <NotebookArt name={illustration} width={58} height={58} />
                            : <Icon size={44} aria-hidden="true" />}
                        <span>{label}<ChevronLeft size={19} aria-hidden="true" /></span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
