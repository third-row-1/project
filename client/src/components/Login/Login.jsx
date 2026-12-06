import { useState } from 'react';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        // Handle login logic here
    };

    return (
        <div className="login-registration-form-container">
            <form onSubmit={handleLogin} className="login-form">
                <h2>התחברות</h2>
                <label htmlFor="email">אימייל</label>
                <input
                    id="email"
                    type="email"
                    placeholder="אימייל"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <label htmlFor="password">סיסמה</label>
                <input
                    id="password"
                    type="password"
                    placeholder="סיסמה"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit" className="full-button">
                    התחברות
                </button>


            </form>
            <div>
                <p>אין לך חשבון? <a href="/register">הירשם עכשיו</a></p>
            </div>
        </div>

    )
}

export default Login;