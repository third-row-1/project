import { useState } from 'react';

function Registration() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVerify, setPasswordVerify] = useState('');

     const handleLogin = (e) => {
        e.preventDefault();
        // Handle login logic here
    };

    return (
        <div>
            <form>
                <label htmlFor="fullName">שם מלא</label>
                <input
                    id="fullName"
                    type="text"
                    placeholder="שם מלא"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                />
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

                <label htmlFor="passwordVerify">אימות סיסמה</label>
                <input
                    id="passwordVerify"
                    type="password"
                    placeholder="אימות סיסמה"
                    value={passwordVerify}
                    onChange={(e) => setPasswordVerify(e.target.value)}
                />

                <button type="submit" className="full-button">
                    יצירת חשבון
                </button>

            </form>

            <div>
                <p>כבר יש לך חשבון? <a href="/login">התחבר עכשיו</a></p>
            </div>
        </div>

    )
}

export default Registration;