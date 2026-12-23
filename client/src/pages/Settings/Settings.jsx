
import React from "react";
import { Link } from "react-router-dom";
import "./Settings.css";

const Settings = () => {
  return (
    <div className="settings-container">
      <h1>הגדרות</h1>

      <Link to="/settings-household">
        <button>הגדרות משק בית</button>
      </Link>

      <Link to="/update-personal-details">
        <button>עדכון פרטים אישיים</button>
      </Link>
    </div>
  );
};

export default Settings;
