import { useForm } from 'react-hook-form';
import { useAuth } from '../contexto/authcontext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import fredUnlogo from '../assets/fred.png';

// Credenciales de la cuenta de demostración (opcionales, definidas en el despliegue)
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL;
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD;

function PaginaLogin() {
    const { register, handleSubmit, setValue, formState: { errors } } = useForm();
    const { signin, errors: signinErrors, isAuthenticated } = useAuth();
    const [enviando, setEnviando] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated) navigate('/fred/home');
    }, [isAuthenticated, navigate]);

    const onSubmit = handleSubmit(async (data) => {
        setEnviando(true);
        await signin(data);
        setEnviando(false);
    });

    const usarDemo = () => {
        setValue('email', DEMO_EMAIL);
        setValue('password', DEMO_PASSWORD);
        onSubmit();
    };

    return (
        <div className='divGeneral' style={{ background: '#2a2e30' }}>
            <div className='flex h-screen items-center justify-center'>
                <img src={fredUnlogo} alt='Logo FRED-UNL' style={{ marginRight: '10%' }} />
                <div className='bg-white max-w-md w-full p-10 rounded-md'>
                    {signinErrors.map((error, i) => (
                        <div className="bg-red-500 p-2 text-white text-center m-2" key={i}>
                            {error}
                        </div>
                    ))}
                    <h1 className='text-2xl text-center text-black'>Login</h1>
                    <form onSubmit={onSubmit}>
                        <input type="email" autoComplete="username" {...register("email", { required: true })}
                            className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                            placeholder="Correo"
                        />
                        {errors.email && <p className="text-red-500">Email Requerido</p>}
                        <input type="password" autoComplete="current-password" {...register("password", { required: true })}
                            className="w-full bg-zinc-700 text-white px-4 py-2 rounded-md my-2"
                            placeholder="Contraseña"
                        />
                        {errors.password && <p className="text-red-500">Contraseña Requerida</p>}
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <button type="submit" disabled={enviando}
                                style={{ background: '#2a2e30', padding: '10px', borderRadius: '10px', marginTop: '10px', minWidth: '35%' }}>
                                {enviando ? 'Ingresando...' : 'Login'}
                            </button>
                            {DEMO_EMAIL && DEMO_PASSWORD && (
                                <button type="button" onClick={usarDemo} disabled={enviando}
                                    style={{ background: '#1e88e5', padding: '10px', borderRadius: '10px', marginTop: '10px', minWidth: '35%' }}>
                                    Entrar con cuenta demo
                                </button>
                            )}
                        </div>
                        {enviando && (
                            <p className="text-gray-500 text-sm text-center mt-3">
                                La API está en un plan gratuito: la primera petición puede tardar hasta un minuto.
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}

export default PaginaLogin;
