
import { useAuth } from '../../context/AuthContext';

function Register() {
    const { login } = useAuth();

    return (
        <div>
            <h2>הרשמה</h2>

            <button
    type="button"
    onClick={() => login({
        userName: "Test",
        email: "test@example.com"
    })}
>
    הרשמה והתחברות
</button>
        </div>
    );
}

export default Register;
