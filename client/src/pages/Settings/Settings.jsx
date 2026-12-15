import React from "react";
import { Link } from 'react-router-dom';

const Settings = () => {
  return (
    <>
      <Link to="/settings-household">
        <button>הגדרות משק בית</button>
      </Link>

      <Link to="/update-personal-details">
        <button>עדכון פרטים אישיים</button>
      </Link>
    </>
  );
};

export default Settings;
